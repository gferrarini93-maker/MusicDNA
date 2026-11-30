import { openDB } from 'idb';
import type { GenreResult } from '../types/musicdna';

export const SONIC_FAMILIES = [
  'Rock & Metal',
  'Brazilian',
  'Electronic & Groove',
  'Hip-Hop & R&B',
  'Pop',
  'Roots, Jazz & Blues',
  'Latin & Global',
  'Classical & Ambient',
] as const;

export const FAMILY_COLORS: Record<string, string> = {
  'Rock & Metal': '#d3ff62',
  Brazilian: '#84cfcb',
  'Electronic & Groove': '#b7a0ff',
  'Hip-Hop & R&B': '#ff8eb4',
  Pop: '#f5c86b',
  'Roots, Jazz & Blues': '#d3ff62',
  'Latin & Global': '#ff8eb4',
  'Classical & Ambient': '#b7a0ff',
};

// Built-in instant dictionary for 0ms resolution of common global + Brazilian artists
const ARTIST_DICTIONARY: Record<string, { family: string; coreGenre: string; subgenres: string[] }> = {
  'led zeppelin': { family: 'Rock & Metal', coreGenre: 'Classic & Hard Rock', subgenres: ['classic rock', 'hard rock', 'blues rock'] },
  'red hot chili peppers': { family: 'Rock & Metal', coreGenre: 'Alternative & Grunge', subgenres: ['funk rock', 'alternative rock'] },
  'greta van fleet': { family: 'Rock & Metal', coreGenre: 'Classic & Hard Rock', subgenres: ['hard rock', 'blues rock'] },
  'pearl jam': { family: 'Rock & Metal', coreGenre: 'Alternative & Grunge', subgenres: ['grunge', 'alternative rock'] },
  'pink floyd': { family: 'Rock & Metal', coreGenre: 'Prog & Psychedelic Rock', subgenres: ['progressive rock', 'psychedelic rock'] },
  'linkin park': { family: 'Rock & Metal', coreGenre: 'Punk, Emo & Nu-Metal', subgenres: ['nu metal', 'alternative rock'] },
  'jack johnson': { family: 'Roots, Jazz & Blues', coreGenre: 'Folk & Acoustic', subgenres: ['acoustic', 'folk rock', 'surf rock'] },
  'creedence clearwater revival': { family: 'Rock & Metal', coreGenre: 'Classic & Hard Rock', subgenres: ['roots rock', 'southern rock'] },
  'dire straits': { family: 'Rock & Metal', coreGenre: 'Classic & Hard Rock', subgenres: ['classic rock', 'roots rock'] },
  nirvana: { family: 'Rock & Metal', coreGenre: 'Alternative & Grunge', subgenres: ['grunge', 'punk rock'] },
  'charlie brown jr.': { family: 'Brazilian', coreGenre: 'Brazilian Rock', subgenres: ['rock nacional', 'skate punk'] },
  'the rolling stones': { family: 'Rock & Metal', coreGenre: 'Classic & Hard Rock', subgenres: ['classic rock', 'blues rock'] },
  'ac/dc': { family: 'Rock & Metal', coreGenre: 'Classic & Hard Rock', subgenres: ['hard rock', 'arena rock'] },
  'lynyrd skynyrd': { family: 'Rock & Metal', coreGenre: 'Classic & Hard Rock', subgenres: ['southern rock', 'classic rock'] },
  'tom misch': { family: 'Hip-Hop & R&B', coreGenre: 'R&B & Neo-Soul', subgenres: ['neo-soul', 'uk jazz'] },
  'fleetwood mac': { family: 'Rock & Metal', coreGenre: 'Classic & Hard Rock', subgenres: ['soft rock', 'classic rock'] },
  america: { family: 'Roots, Jazz & Blues', coreGenre: 'Folk & Acoustic', subgenres: ['folk rock', 'soft rock'] },
  parcels: { family: 'Electronic & Groove', coreGenre: 'House & Nu-Disco', subgenres: ['nu-disco', 'indie dance'] },
  'lofi fruits music': { family: 'Electronic & Groove', coreGenre: 'Lo-Fi & Chillhop', subgenres: ['lo-fi beats', 'chillhop'] },
  'chris stapleton': { family: 'Roots, Jazz & Blues', coreGenre: 'Country & Americana', subgenres: ['outlaw country', 'southern soul'] },
  'bob marley & the wailers': { family: 'Roots, Jazz & Blues', coreGenre: 'Reggae & Dub', subgenres: ['roots reggae', 'dub'] },
  'the kooks': { family: 'Rock & Metal', coreGenre: 'Indie Rock & Post-Punk', subgenres: ['indie rock', 'britpop'] },
  'tom petty': { family: 'Rock & Metal', coreGenre: 'Classic & Hard Rock', subgenres: ['heartland rock', 'classic rock'] },
  coldplay: { family: 'Pop', coreGenre: 'Mainstream & Synthpop', subgenres: ['pop rock', 'britpop'] },
  'vintage culture': { family: 'Electronic & Groove', coreGenre: 'House & Nu-Disco', subgenres: ['brazilian bass', 'deep house'] },
  'tame impala': { family: 'Rock & Metal', coreGenre: 'Prog & Psychedelic Rock', subgenres: ['psychedelic pop', 'neo-psychedelia'] },
  'fred again..': { family: 'Electronic & Groove', coreGenre: 'House & Nu-Disco', subgenres: ['uk garage', 'stutter house'] },
  sza: { family: 'Hip-Hop & R&B', coreGenre: 'R&B & Neo-Soul', subgenres: ['alternative r&b', 'neo-soul'] },
  'arctic monkeys': { family: 'Rock & Metal', coreGenre: 'Indie Rock & Post-Punk', subgenres: ['indie rock', 'garage rock'] },
  'the strokes': { family: 'Rock & Metal', coreGenre: 'Indie Rock & Post-Punk', subgenres: ['indie rock', 'post-punk revival'] },
  'foo fighters': { family: 'Rock & Metal', coreGenre: 'Alternative & Grunge', subgenres: ['post-grunge', 'alternative rock'] },
  metallica: { family: 'Rock & Metal', coreGenre: 'Metal', subgenres: ['thrash metal', 'heavy metal'] },
  'legião urbana': { family: 'Brazilian', coreGenre: 'Brazilian Rock', subgenres: ['rock nacional', 'post-punk'] },
  'chico buarque': { family: 'Brazilian', coreGenre: 'MPB & Bossa Nova', subgenres: ['mpb', 'bossa nova'] },
  'caetano veloso': { family: 'Brazilian', coreGenre: 'MPB & Bossa Nova', subgenres: ['mpb', 'tropicalia'] },
  'zeca pagodinho': { family: 'Brazilian', coreGenre: 'Samba & Pagode', subgenres: ['samba', 'pagode'] },
  'marília mendonça': { family: 'Brazilian', coreGenre: 'Sertanejo & Forró', subgenres: ['sertanejo universitário'] },
  anitta: { family: 'Brazilian', coreGenre: 'Brazilian Funk', subgenres: ['funk carioca', 'pop'] },
  'daft punk': { family: 'Electronic & Groove', coreGenre: 'House & Nu-Disco', subgenres: ['french house', 'nu-disco'] },
  'kendrick lamar': { family: 'Hip-Hop & R&B', coreGenre: 'Hip-Hop & Boom Bap', subgenres: ['west coast hip hop', 'conscious rap'] },
  'travis scott': { family: 'Hip-Hop & R&B', coreGenre: 'Trap & Drill', subgenres: ['trap', 'psychedelic trap'] },
  'taylor swift': { family: 'Pop', coreGenre: 'Mainstream & Synthpop', subgenres: ['pop', 'synthpop'] },
  'miles davis': { family: 'Roots, Jazz & Blues', coreGenre: 'Jazz & Fusion', subgenres: ['modal jazz', 'jazz fusion'] },
  'b.b. king': { family: 'Roots, Jazz & Blues', coreGenre: 'Blues', subgenres: ['electric blues', 'blues'] },
  'bad bunny': { family: 'Latin & Global', coreGenre: 'Reggaeton & Latin Urban', subgenres: ['reggaeton', 'latin trap'] },
  'hans zimmer': { family: 'Classical & Ambient', coreGenre: 'Classical & Soundtrack', subgenres: ['film score', 'orchestral'] },
};

const TAG_RULES: { keywords: string[]; family: string; coreGenre: string }[] = [
  { keywords: ['bossa nova', 'mpb', 'tropicalia'], family: 'Brazilian', coreGenre: 'MPB & Bossa Nova' },
  { keywords: ['samba', 'pagode'], family: 'Brazilian', coreGenre: 'Samba & Pagode' },
  { keywords: ['sertanejo', 'forro', 'forró', 'piseiro'], family: 'Brazilian', coreGenre: 'Sertanejo & Forró' },
  { keywords: ['funk carioca', 'baile funk', 'brazilian funk', 'funk ostentacao'], family: 'Brazilian', coreGenre: 'Brazilian Funk' },
  { keywords: ['brazilian rock', 'rock nacional', 'rock brasileiro'], family: 'Brazilian', coreGenre: 'Brazilian Rock' },
  { keywords: ['classic rock', 'hard rock', 'southern rock', 'arena rock', 'heartland rock', 'blues rock'], family: 'Rock & Metal', coreGenre: 'Classic & Hard Rock' },
  { keywords: ['grunge', 'alternative rock', 'post-grunge', 'funk rock'], family: 'Rock & Metal', coreGenre: 'Alternative & Grunge' },
  { keywords: ['indie rock', 'post-punk', 'britpop', 'shoegaze', 'garage rock'], family: 'Rock & Metal', coreGenre: 'Indie Rock & Post-Punk' },
  { keywords: ['progressive rock', 'prog rock', 'psychedelic', 'krautrock'], family: 'Rock & Metal', coreGenre: 'Prog & Psychedelic Rock' },
  { keywords: ['punk', 'emo', 'nu metal', 'nu-metal', 'pop punk', 'hardcore'], family: 'Rock & Metal', coreGenre: 'Punk, Emo & Nu-Metal' },
  { keywords: ['metal', 'thrash', 'deathcore', 'djent'], family: 'Rock & Metal', coreGenre: 'Metal' },
  { keywords: ['lo-fi', 'lofi', 'chillhop', 'chillout'], family: 'Electronic & Groove', coreGenre: 'Lo-Fi & Chillhop' },
  { keywords: ['house', 'nu-disco', 'disco', 'deep house', 'french house', 'uk garage'], family: 'Electronic & Groove', coreGenre: 'House & Nu-Disco' },
  { keywords: ['techno', 'trance', 'minimal'], family: 'Electronic & Groove', coreGenre: 'Techno & Trance' },
  { keywords: ['edm', 'dubstep', 'drum and bass', 'dnb', 'electro', 'electronic'], family: 'Electronic & Groove', coreGenre: 'EDM & Bass / DnB' },
  { keywords: ['trap', 'drill', 'phonk'], family: 'Hip-Hop & R&B', coreGenre: 'Trap & Drill' },
  { keywords: ['hip hop', 'hip-hop', 'rap', 'boom bap'], family: 'Hip-Hop & R&B', coreGenre: 'Hip-Hop & Boom Bap' },
  { keywords: ['r&b', 'neo-soul', 'neo soul', 'soul', 'motown'], family: 'Hip-Hop & R&B', coreGenre: 'R&B & Neo-Soul' },
  { keywords: ['funk'], family: 'Hip-Hop & R&B', coreGenre: 'Funk & Soul' },
  { keywords: ['k-pop', 'kpop', 'j-pop', 'jpop'], family: 'Pop', coreGenre: 'K-Pop & Asian Pop' },
  { keywords: ['indie pop', 'bedroom pop', 'dream pop'], family: 'Pop', coreGenre: 'Indie & Bedroom Pop' },
  { keywords: ['pop', 'synthpop', 'electropop'], family: 'Pop', coreGenre: 'Mainstream & Synthpop' },
  { keywords: ['country', 'americana', 'bluegrass'], family: 'Roots, Jazz & Blues', coreGenre: 'Country & Americana' },
  { keywords: ['folk', 'acoustic', 'singer-songwriter'], family: 'Roots, Jazz & Blues', coreGenre: 'Folk & Acoustic' },
  { keywords: ['blues'], family: 'Roots, Jazz & Blues', coreGenre: 'Blues' },
  { keywords: ['jazz', 'fusion', 'bebop'], family: 'Roots, Jazz & Blues', coreGenre: 'Jazz & Fusion' },
  { keywords: ['reggae', 'dub', 'ska'], family: 'Roots, Jazz & Blues', coreGenre: 'Reggae & Dub' },
  { keywords: ['reggaeton', 'latin trap', 'urbano'], family: 'Latin & Global', coreGenre: 'Reggaeton & Latin Urban' },
  { keywords: ['latin', 'salsa', 'bachata', 'cumbia'], family: 'Latin & Global', coreGenre: 'Latin Pop & Salsa' },
  { keywords: ['afrobeats', 'afropop', 'world'], family: 'Latin & Global', coreGenre: 'Afrobeats & World' },
  { keywords: ['classical', 'orchestral', 'soundtrack', 'score', 'piano'], family: 'Classical & Ambient', coreGenre: 'Classical & Soundtrack' },
  { keywords: ['ambient', 'instrumental', 'new age'], family: 'Classical & Ambient', coreGenre: 'Ambient & Instrumental' },
];

export function mapTagsToTaxonomy(artist: string, rawTags: string[]): GenreResult {
  const lowerTags = rawTags.map((t) => t.toLowerCase().trim()).filter(Boolean);
  for (const rule of TAG_RULES) {
    for (const kw of rule.keywords) {
      if (lowerTags.some((t) => t.includes(kw))) {
        return {
          artist,
          family: rule.family,
          coreGenre: rule.coreGenre,
          subgenres: lowerTags.slice(0, 4),
          source: 'musicbrainz',
        };
      }
    }
  }
  return {
    artist,
    family: 'Rock & Metal',
    coreGenre: 'Indie Rock & Post-Punk',
    subgenres: lowerTags.slice(0, 3),
    source: 'fallback',
  };
}

async function getGenreDb() {
  return openDB('groove-musicdna-cache', 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('artist_genres')) {
        db.createObjectStore('artist_genres', { keyPath: 'artist' });
      }
    },
  });
}

export function lookupInstantGenre(artist: string): GenreResult | null {
  const hit = ARTIST_DICTIONARY[artist.toLowerCase().trim()];
  if (!hit) return null;
  return {
    artist,
    family: hit.family,
    coreGenre: hit.coreGenre,
    subgenres: hit.subgenres,
    source: 'dictionary',
  };
}

export async function enrichTopArtistsGenres(
  artistNames: string[],
  onProgress: (resolvedMap: Record<string, GenreResult>, resolvedCount: number, total: number) => void,
  signal?: AbortSignal
) {
  const resolved: Record<string, GenreResult> = {};
  const toFetch: string[] = [];

  const db = await getGenreDb().catch(() => null);

  for (const name of artistNames) {
    const instant = lookupInstantGenre(name);
    if (instant) {
      resolved[name] = instant;
      continue;
    }
    if (db) {
      const cached = await db.get('artist_genres', name.toLowerCase());
      if (cached) {
        resolved[name] = { ...cached, artist: name };
        continue;
      }
    }
    toFetch.push(name);
  }

  onProgress({ ...resolved }, Object.keys(resolved).length, artistNames.length);

  // Fetch remaining artists progressively from MusicBrainz (respecting 1 req / 1.1s rate limit)
  for (const name of toFetch) {
    if (signal?.aborted) break;
    try {
      const url = `https://musicbrainz.org/ws/2/artist/?query=artist:${encodeURIComponent(name)}&limit=1&fmt=json`;
      const res = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal,
      });
      if (res.ok) {
        const json = await res.json();
        const tags: string[] = (json.artists?.[0]?.tags || [])
          .sort((a: { count?: number }, b: { count?: number }) => (b.count || 0) - (a.count || 0))
          .map((t: { name: string }) => t.name);
        const mapped = mapTagsToTaxonomy(name, tags);
        resolved[name] = mapped;
        if (db && tags.length > 0) {
          await db.put('artist_genres', { ...mapped, artist: name.toLowerCase() });
        }
      }
    } catch {
      // Silently continue on network/abort
    }
    onProgress({ ...resolved }, Object.keys(resolved).length, artistNames.length);
    await new Promise((r) => setTimeout(r, 1100));
  }
}
