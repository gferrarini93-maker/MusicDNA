import type {
  AlbumStat,
  ArtistStat,
  DataFormatMode,
  EraBlendTrack,
  MusicDNAReport,
  MusicalEra,
  NormalizedPlay,
  TrackStat,
  YearRecap,
} from '../types/musicdna';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ERA_COLORS = ['#d3ff62', '#b7a0ff', '#ff8eb4', '#84cfcb', '#f5c86b'];

function computeShannonEntropyScore(counts: number[]): number {
  const total = counts.reduce((s, c) => s + c, 0);
  if (total <= 0 || counts.length <= 1) return 0;
  let h = 0;
  for (const c of counts) {
    if (c <= 0) continue;
    const p = c / total;
    h -= p * Math.log2(p);
  }
  const maxH = Math.log2(counts.length);
  return maxH > 0 ? Math.min(100, Math.round((h / maxH) * 100)) : 0;
}

function cosineSimilarity(a: Record<string, number>, b: Record<string, number>): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (const k in a) {
    normA += a[k] * a[k];
    if (b[k]) dot += a[k] * b[k];
  }
  for (const k in b) {
    normB += b[k] * b[k];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function aggregateArtists(plays: NormalizedPlay[]): ArtistStat[] {
  const map = new Map<
    string,
    {
      ms: number;
      plays: number;
      validPlays: number;
      skips: number;
      years: Set<number>;
      firstDate: string;
      lastDate: string;
      tracks: Map<string, number>;
    }
  >();

  for (const p of plays) {
    let entry = map.get(p.artist);
    if (!entry) {
      entry = {
        ms: 0,
        plays: 0,
        validPlays: 0,
        skips: 0,
        years: new Set(),
        firstDate: p.dateStr,
        lastDate: p.dateStr,
        tracks: new Map(),
      };
      map.set(p.artist, entry);
    }
    entry.ms += p.msPlayed;
    entry.plays += 1;
    if (p.isValidPlay) entry.validPlays += 1;
    if (p.isSkip) entry.skips += 1;
    entry.years.add(p.year);
    if (p.dateStr < entry.firstDate) entry.firstDate = p.dateStr;
    if (p.dateStr > entry.lastDate) entry.lastDate = p.dateStr;
    entry.tracks.set(p.track, (entry.tracks.get(p.track) || 0) + 1);
  }

  const out: ArtistStat[] = [];
  for (const [name, e] of map.entries()) {
    let topTrack = '';
    let topCnt = -1;
    for (const [t, c] of e.tracks.entries()) {
      if (c > topCnt) {
        topCnt = c;
        topTrack = t;
      }
    }
    out.push({
      name,
      hours: Number((e.ms / 3600000).toFixed(1)),
      plays: e.plays,
      validPlays: e.validPlays,
      skips: e.skips,
      skipRate: e.plays > 0 ? Math.round((e.skips / e.plays) * 100) : 0,
      yearsActive: Array.from(e.years).sort((a, b) => a - b),
      firstDate: e.firstDate,
      lastDate: e.lastDate,
      topTrack,
    });
  }

  return out.sort((a, b) => b.hours - a.hours);
}

function aggregateTracks(plays: NormalizedPlay[]): TrackStat[] {
  const map = new Map<
    string,
    { track: string; artist: string; album: string | null; plays: number; validPlays: number; ms: number; firstDate: string }
  >();
  for (const p of plays) {
    const key = `${p.track}|||${p.artist}`;
    let e = map.get(key);
    if (!e) {
      e = { track: p.track, artist: p.artist, album: p.album, plays: 0, validPlays: 0, ms: 0, firstDate: p.dateStr };
      map.set(key, e);
    }
    e.plays += 1;
    if (p.isValidPlay) e.validPlays += 1;
    e.ms += p.msPlayed;
    if (!e.album && p.album) e.album = p.album;
    if (p.dateStr < e.firstDate) e.firstDate = p.dateStr;
  }
  return Array.from(map.values())
    .map((e) => ({
      track: e.track,
      artist: e.artist,
      album: e.album,
      plays: e.plays,
      validPlays: e.validPlays,
      hours: Number((e.ms / 3600000).toFixed(1)),
      firstDate: e.firstDate,
    }))
    .sort((a, b) => b.validPlays - a.validPlays || b.hours - a.hours);
}

function aggregateAlbums(plays: NormalizedPlay[]): AlbumStat[] {
  const map = new Map<string, { album: string; artist: string; ms: number; validPlays: number; tracks: Set<string> }>();
  for (const p of plays) {
    if (!p.album) continue;
    const key = `${p.album}|||${p.artist}`;
    let e = map.get(key);
    if (!e) {
      e = { album: p.album, artist: p.artist, ms: 0, validPlays: 0, tracks: new Set() };
      map.set(key, e);
    }
    e.ms += p.msPlayed;
    if (p.isValidPlay) e.validPlays += 1;
    e.tracks.add(p.track);
  }
  return Array.from(map.values())
    .filter((e) => e.tracks.size >= 2 || e.validPlays >= 10)
    .map((e) => ({
      album: e.album,
      artist: e.artist,
      hours: Number((e.ms / 3600000).toFixed(1)),
      validPlays: e.validPlays,
      uniqueTracks: e.tracks.size,
    }))
    .sort((a, b) => b.hours - a.hours);
}

function longestStreakForDays(dates: Set<string>): number {
  const sorted = Array.from(dates).sort();
  if (sorted.length === 0) return 0;
  let best = 1;
  let curr = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1]).getTime();
    const next = new Date(sorted[i]).getTime();
    if (Math.round((next - prev) / 86400000) === 1) {
      curr += 1;
      if (curr > best) best = curr;
    } else {
      curr = 1;
    }
  }
  return best;
}

export function buildMusicDNAReport(
  allPlays: NormalizedPlay[],
  meta: { mode: DataFormatMode; isSample: boolean; fileCount: number; totalRawRecords: number }
): MusicDNAReport {
  const musicPlays = allPlays.filter((p) => p.mediaType === 'music');
  const podcastPlays = allPlays.filter((p) => p.mediaType === 'podcast').length;
  const audiobookPlays = allPlays.filter((p) => p.mediaType === 'audiobook').length;

  const validMusic = musicPlays.filter((p) => p.isValidPlay);
  const totalMs = musicPlays.reduce((s, p) => s + p.msPlayed, 0);
  const totalHours = Number((totalMs / 3600000).toFixed(1));
  const equivalentDays = Number((totalHours / 24).toFixed(1));

  const minDate = musicPlays[0]?.dateStr ?? '';
  const maxDate = musicPlays[musicPlays.length - 1]?.dateStr ?? '';
  const maxTs = musicPlays[musicPlays.length - 1]?.tsMs ?? Date.now();
  const oneYearAgo = maxTs - 365 * 86400000;
  const recentPlays = musicPlays.filter((p) => p.tsMs >= oneYearAgo);

  const allArtists = aggregateArtists(musicPlays);
  const recentArtists = aggregateArtists(recentPlays);
  const allTracks = aggregateTracks(musicPlays);
  const allAlbums = aggregateAlbums(musicPlays);

  // Countries & Platforms
  const countryMap = new Map<string, number>();
  const platformMap = new Map<string, { plays: number; minY: number; maxY: number }>();
  const circadianGrid = Array.from({ length: 7 }, () => Array(24).fill(0));
  const dayHoursMap = new Map<string, { ms: number; plays: number }>();
  const trackMonthMap = new Map<string, { track: string; artist: string; months: Map<string, number>; total: number }>();

  let shuffleTrue = 0;
  let trackdoneCount = 0;
  let skipCount = 0;
  let incognitoPlays = 0;
  let offlinePlays = 0;

  for (const p of musicPlays) {
    if (p.country) countryMap.set(p.country, (countryMap.get(p.country) || 0) + 1);
    if (p.platform) {
      const pf = platformMap.get(p.platform) || { plays: 0, minY: p.year, maxY: p.year };
      pf.plays += 1;
      if (p.year < pf.minY) pf.minY = p.year;
      if (p.year > pf.maxY) pf.maxY = p.year;
      platformMap.set(p.platform, pf);
    }
    circadianGrid[p.dayOfWeek][p.hourLocal] += p.msPlayed / 3600000;
    const dh = dayHoursMap.get(p.dateStr) || { ms: 0, plays: 0 };
    dh.ms += p.msPlayed;
    dh.plays += 1;
    dayHoursMap.set(p.dateStr, dh);

    if (p.shuffle) shuffleTrue += 1;
    if (p.reasonEnd === 'trackdone') trackdoneCount += 1;
    if (p.isSkip) skipCount += 1;
    if (p.incognito) incognitoPlays += 1;
    if (p.offline) offlinePlays += 1;

    if (p.isValidPlay) {
      const tk = `${p.track}|||${p.artist}`;
      let tm = trackMonthMap.get(tk);
      if (!tm) {
        tm = { track: p.track, artist: p.artist, months: new Map(), total: 0 };
        trackMonthMap.set(tk, tm);
      }
      const ym = p.dateStr.slice(0, 7);
      tm.months.set(ym, (tm.months.get(ym) || 0) + 1);
      tm.total += 1;
    }
  }

  const countries = Array.from(countryMap.entries())
    .map(([code, plays]) => ({
      code,
      plays,
      pct: Number(((plays / Math.max(1, musicPlays.length)) * 100).toFixed(1)),
    }))
    .sort((a, b) => b.plays - a.plays);

  const platforms = Array.from(platformMap.entries())
    .map(([label, d]) => ({ label, plays: d.plays, firstYear: d.minY, lastYear: d.maxY }))
    .sort((a, b) => b.plays - a.plays);

  // Longest day
  let longestDay: { date: string; hours: number; plays: number } | null = null;
  for (const [date, d] of dayHoursMap.entries()) {
    const h = Number((d.ms / 3600000).toFixed(1));
    if (!longestDay || h > longestDay.hours) {
      longestDay = { date, hours: h, plays: d.plays };
    }
  }

  // Comet track (high single-month burst, disappeared afterward)
  let cometTrack: { track: string; artist: string; peakMonth: string; peakPlays: number } | null = null;
  let bestCometScore = 0;
  for (const tm of trackMonthMap.values()) {
    if (tm.total < 15) continue;
    let peakMonth = '';
    let peakPlays = 0;
    for (const [m, c] of tm.months.entries()) {
      if (c > peakPlays) {
        peakPlays = c;
        peakMonth = m;
      }
    }
    const concentration = peakPlays / tm.total;
    const score = peakPlays * concentration;
    if (concentration >= 0.55 && score > bestCometScore) {
      bestCometScore = score;
      cometTrack = { track: tm.track, artist: tm.artist, peakMonth, peakPlays };
    }
  }

  // Group plays by year
  const playsByYear = new Map<number, NormalizedPlay[]>();
  for (const p of musicPlays) {
    const arr = playsByYear.get(p.year) || [];
    arr.push(p);
    playsByYear.set(p.year, arr);
  }
  const sortedYears = Array.from(playsByYear.keys()).sort((a, b) => a - b);

  // Yearly Diversity & Recaps
  const yearlyDiversity: MusicDNAReport['yearlyDiversity'] = [];
  const yearArtistVectors = new Map<number, Record<string, number>>();
  const yearRecaps: YearRecap[] = [];
  const recentArtistSet = new Set(recentArtists.slice(0, 100).map((a) => a.name));

  for (const y of sortedYears) {
    const yPlays = playsByYear.get(y)!;
    const yArtists = aggregateArtists(yPlays);
    const yTracks = aggregateTracks(yPlays);
    const yAlbums = aggregateAlbums(yPlays);
    const yValid = yPlays.filter((p) => p.isValidPlay);
    const yHours = Number((yPlays.reduce((s, p) => s + p.msPlayed, 0) / 3600000).toFixed(1));
    const entropy = computeShannonEntropyScore(yArtists.map((a) => a.hours));

    yearlyDiversity.push({
      year: y,
      hours: yHours,
      uniqueArtists: yArtists.length,
      uniqueTracks: yTracks.length,
      entropyScore: entropy,
    });

    const vec: Record<string, number> = {};
    for (const a of yArtists.slice(0, 60)) vec[a.name] = a.hours;
    yearArtistVectors.set(y, vec);

    // Longest streak in year
    const yDates = new Set(yPlays.map((p) => p.dateStr));
    const streak = longestStreakForDays(yDates);

    // Artist race (cumulative valid plays Jan -> Dec for top 5)
    const top5Names = yArtists.slice(0, 5).map((a) => a.name);
    const cumulative: Record<string, number> = {};
    for (const n of top5Names) cumulative[n] = 0;

    const artistRaceMonths = MONTH_NAMES.map((mName, mIdx) => {
      for (const p of yValid) {
        if (p.month === mIdx && cumulative[p.artist] !== undefined) {
          cumulative[p.artist] += 1;
        }
      }
      return { month: mName, totals: { ...cumulative } };
    });

    // 3 Intra-year phases
    const phaseBuckets = [
      { label: 'Early Year', months: 'Jan – Apr', plays: yPlays.filter((p) => p.month <= 3) },
      { label: 'Mid Year', months: 'May – Aug', plays: yPlays.filter((p) => p.month >= 4 && p.month <= 7) },
      { label: 'Late Year', months: 'Sep – Dec', plays: yPlays.filter((p) => p.month >= 8) },
    ];
    const phases = phaseBuckets
      .filter((b) => b.plays.length > 0)
      .map((b) => {
        const bArtists = aggregateArtists(b.plays);
        const topA = bArtists[0]?.name || 'Various';
        const bHours = Number((b.plays.reduce((s, p) => s + p.msPlayed, 0) / 3600000).toFixed(1));
        return {
          label: b.label,
          months: b.months,
          vibeTitle: bArtists.length > 400 ? 'Wide Exploration' : `${topA} Focus`,
          topArtist: topA,
          hours: bHours,
        };
      });

    // Behavioral Club for the year
    const yShufflePct = yPlays.filter((p) => p.shuffle).length / Math.max(1, yPlays.length);
    let clubName = 'Cosmic Stereo Club';
    let clubRole = 'Anchor';
    if (entropy >= 80 || yArtists.length > 1800) {
      clubName = 'Discovery Vanguard';
      clubRole = 'Scout';
    } else if (yShufflePct < 0.45) {
      clubName = 'Grit & Album Collective';
      clubRole = 'Purist';
    } else if (yHours > 600) {
      clubName = 'Full Charge Crew';
      clubRole = 'Devotee';
    }

    const quiz =
      yArtists.length >= 4
        ? {
            question: `Do you remember your #1 most-listened artist in ${y}?`,
            correctArtist: yArtists[0].name,
            options: [yArtists[0].name, yArtists[1].name, yArtists[2].name, yArtists[3].name].sort(),
          }
        : null;

    yearRecaps.push({
      year: y,
      isPartial: y === sortedYears[0] && yPlays.length < 1500,
      hours: yHours,
      validPlays: yValid.length,
      totalPlays: yPlays.length,
      uniqueArtists: yArtists.length,
      uniqueTracks: yTracks.length,
      entropyScore: entropy,
      longestStreakDays: streak,
      clubName,
      clubRole,
      topArtists: yArtists.slice(0, 10),
      topTracks: yTracks.slice(0, 10),
      topAlbums: yAlbums.slice(0, 6),
      artistRaceMonths,
      phases,
      quiz,
    });
  }

  // Segment Eras using cosine similarity across consecutive years
  const eras: MusicalEra[] = [];
  if (sortedYears.length > 0) {
    let eraGroups: number[][] = [[sortedYears[0]]];
    for (let i = 1; i < sortedYears.length; i++) {
      const prevY = sortedYears[i - 1];
      const currY = sortedYears[i];
      const sim = cosineSimilarity(yearArtistVectors.get(prevY) || {}, yearArtistVectors.get(currY) || {});
      const prevDiv = yearlyDiversity.find((d) => d.year === prevY)!;
      const currDiv = yearlyDiversity.find((d) => d.year === currY)!;
      const artistJump = currDiv.uniqueArtists / Math.max(1, prevDiv.uniqueArtists);

      if (sim < 0.58 || artistJump > 1.8 || eraGroups[eraGroups.length - 1].length >= 4) {
        eraGroups.push([currY]);
      } else {
        eraGroups[eraGroups.length - 1].push(currY);
      }
    }

    // Merge tiny 1-year trailing/leading groups if there are > 5 eras
    if (eraGroups.length > 5) {
      eraGroups = eraGroups.slice(0, 4).concat([eraGroups.slice(4).flat()]);
    }

    eraGroups.forEach((yrs, idx) => {
      const ePlays = musicPlays.filter((p) => yrs.includes(p.year));
      const eArtists = aggregateArtists(ePlays);
      const eTracks = aggregateTracks(ePlays);
      const eHours = Number((ePlays.reduce((s, p) => s + p.msPlayed, 0) / 3600000).toFixed(1));

      const platCounts = new Map<string, number>();
      for (const p of ePlays) if (p.platform) platCounts.set(p.platform, (platCounts.get(p.platform) || 0) + 1);
      let primaryPlatform = 'Multi-device';
      let bestP = -1;
      for (const [pl, c] of platCounts.entries()) {
        if (c > bestP) {
          bestP = c;
          primaryPlatform = pl;
        }
      }

      const top20 = eArtists.slice(0, 20);
      const surviving = top20.filter((a) => recentArtistSet.has(a.name)).length;
      const survivalRatePct = top20.length > 0 ? Math.round((surviving / top20.length) * 100) : 0;

      const lead = eArtists[0]?.name || 'Eclectic';
      const title =
        eArtists.length > 2500
          ? 'The Great Exploration Surge'
          : idx === 0
          ? `${lead} Foundations`
          : idx === eraGroups.length - 1
          ? 'Current Sonic Identity'
          : `${lead} & Evolution`;

      eras.push({
        id: `era-${idx}`,
        title,
        subtitle: yrs.length === 1 ? `${yrs[0]}` : `${yrs[0]} – ${yrs[yrs.length - 1]}`,
        startYear: yrs[0],
        endYear: yrs[yrs.length - 1],
        years: yrs,
        hours: eHours,
        uniqueArtists: eArtists.length,
        topArtists: eArtists.slice(0, 5).map((a) => ({ name: a.name, hours: a.hours })),
        signatureTrack: eTracks[0]
          ? { track: eTracks[0].track, artist: eTracks[0].artist, plays: eTracks[0].validPlays }
          : { track: '-', artist: '-', plays: 0 },
        primaryPlatform,
        survivalRatePct,
        accentColor: ERA_COLORS[idx % ERA_COLORS.length],
      });
    });
  }

  // Turning Point Year = year with peak unique artists
  const turningPointYear =
    yearlyDiversity.length > 0
      ? yearlyDiversity.reduce((best, cur) => (cur.uniqueArtists > best.uniqueArtists ? cur : best), yearlyDiversity[0]).year
      : null;

  // DNA 5 Axes
  const overallEntropy = computeShannonEntropyScore(allArtists.slice(0, 300).map((a) => a.hours));
  const recentEntropy = computeShannonEntropyScore(recentArtists.slice(0, 300).map((a) => a.hours));
  const anchors = allArtists.filter((a) => a.yearsActive.length >= Math.min(4, sortedYears.length));
  const loyaltyScore = Math.min(100, Math.round((anchors.length / Math.max(1, Math.min(40, allArtists.length))) * 100));
  const completionPct = Math.round(((musicPlays.length - skipCount) / Math.max(1, musicPlays.length)) * 100);
  const sequentialPct = Math.round(((musicPlays.length - shuffleTrue) / Math.max(1, musicPlays.length)) * 100);
  const firstTimeRecent = recentArtists.filter((a) => a.yearsActive.length === 1).length;
  const discoveryScore = Math.min(100, Math.round((firstTimeRecent / Math.max(1, recentArtists.length)) * 115));

  // Dynamic Archetype
  const top1 = allArtists[0]?.name || 'Eclectic';
  const isExploringNow = recentEntropy >= overallEntropy || discoveryScore > 65;
  const archetype = {
    title: loyaltyScore >= 60 ? `The ${top1} Loyalist` : 'The Genre-Fluid Wanderer',
    highlight: isExploringNow ? 'in an Exploration Surge' : 'with Deep Roots',
    description: `Anchored by ${anchors.length} lifelong artists while spanning ${allArtists.length.toLocaleString()} voices across ${sortedYears.length} years.`,
    badge: isExploringNow ? '↗ Exploration surge' : '⚓ Deep roots',
  };

  // Roots Matrix
  const comets = allArtists
    .filter((a) => a.yearsActive.length <= 2 && a.hours >= 5 && !recentArtistSet.has(a.name))
    .slice(0, 8);
  const rising = recentArtists.filter((a) => a.yearsActive.length <= 2).slice(0, 8);

  // Build Definitive 30-Track Era-Proportional Playlist
  const definitivePlaylist: EraBlendTrack[] = [];
  if (eras.length > 0) {
    const totalEraHours = eras.reduce((s, e) => s + e.hours, 0) || 1;
    const quotas = eras.map((e) => Math.max(1, Math.round((e.hours / totalEraHours) * 30)));
    let quotaSum = quotas.reduce((s, q) => s + q, 0);
    // Adjust largest era quota so total equals exactly 30
    const largestIdx = eras.reduce((best, cur, idx) => (cur.hours > eras[best].hours ? idx : best), 0);
    quotas[largestIdx] = Math.max(1, quotas[largestIdx] + (30 - quotaSum));

    const usedKeys = new Set<string>();
    eras.forEach((era, idx) => {
      const ePlays = musicPlays.filter((p) => era.years.includes(p.year));
      const eTracks = aggregateTracks(ePlays);
      let added = 0;
      for (const t of eTracks) {
        if (added >= quotas[idx] || definitivePlaylist.length >= 30) break;
        const key = `${t.track.toLowerCase()}|||${t.artist.toLowerCase()}`;
        if (usedKeys.has(key)) continue;
        usedKeys.add(key);
        definitivePlaylist.push({
          track: t.track,
          artist: t.artist,
          album: t.album,
          plays: t.validPlays,
          eraTitle: era.title,
          eraColor: era.accentColor,
        });
        added += 1;
      }
    });
  }

  // Skip DNA
  const qualifiedForSkip = allArtists.filter((a) => a.plays >= 30);
  const unskippableArtists = [...qualifiedForSkip].sort((a, b) => a.skipRate - b.skipRate).slice(0, 5);
  const mostSkippedArtists = [...qualifiedForSkip].sort((a, b) => b.skipRate - a.skipRate).slice(0, 5);

  return {
    mode: meta.mode,
    isSample: meta.isSample,
    fileCount: meta.fileCount,
    totalRawRecords: meta.totalRawRecords,
    validMusicPlays: validMusic.length,
    podcastPlays,
    audiobookPlays,
    minDate,
    maxDate,
    totalHours,
    equivalentDays,
    uniqueArtists: allArtists.length,
    uniqueTracks: allTracks.length,
    uniqueAlbums: allAlbums.length,
    countries,
    platforms,
    allTimeTopTrack: allTracks[0] ?? null,
    allTimeTopAlbums: allAlbums.slice(0, 12),
    definitivePlaylist,
    allTimeTopArtists: allArtists.slice(0, 25),
    recentTopArtists: recentArtists.slice(0, 25),
    dnaAxes: {
      diversity: overallEntropy,
      loyalty: loyaltyScore,
      completion: completionPct,
      albumMode: sequentialPct,
      discovery: discoveryScore,
    },
    archetype,
    radarComparison: [
      { axis: 'Diversity', allTime: overallEntropy, recent: recentEntropy },
      { axis: 'Loyalty', allTime: loyaltyScore, recent: Math.max(25, loyaltyScore - 10) },
      { axis: 'Completion', allTime: completionPct, recent: completionPct },
      { axis: 'Album Mode', allTime: sequentialPct, recent: sequentialPct },
      { axis: 'Discovery', allTime: Math.max(30, discoveryScore - 12), recent: discoveryScore },
    ],
    eras,
    turningPointYear,
    yearlyDiversity,
    rootsMatrix: {
      anchors: anchors.slice(0, 8),
      comets,
      rising,
    },
    circadianGrid,
    listeningIntent: {
      sequentialPct,
      shufflePct: 100 - sequentialPct,
      completionPct,
      skipRatePct: 100 - completionPct,
      unskippableArtists,
      mostSkippedArtists,
    },
    curiosities: {
      cometTrack,
      longestDay,
      incognitoPlays,
      offlinePlays,
    },
    yearRecaps,
  };
}
