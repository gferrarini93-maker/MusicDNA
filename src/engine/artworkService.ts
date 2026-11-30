import { openDB } from 'idb';

async function getArtworkDb() {
  return openDB('groove-artwork-cache', 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('artworks')) {
        db.createObjectStore('artworks', { keyPath: 'key' });
      }
    },
  });
}

async function fetchItunesArtwork(term: string, entity: 'album' | 'song'): Promise<string | null> {
  try {
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=${entity}&limit=1`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const rawUrl: string | undefined = data.results?.[0]?.artworkUrl100;
    if (!rawUrl) return null;
    return rawUrl.replace('100x100bb', '300x300bb');
  } catch {
    return null;
  }
}

export async function resolveArtworksBatch(
  items: { key: string; query: string; entity: 'album' | 'song' }[],
  onUpdate: (map: Record<string, string>) => void,
  signal?: AbortSignal
) {
  const resultMap: Record<string, string> = {};
  const missing: typeof items = [];

  const db = await getArtworkDb().catch(() => null);

  for (const item of items) {
    if (db) {
      const cached = await db.get('artworks', item.key);
      if (cached?.url) {
        resultMap[item.key] = cached.url;
        continue;
      }
    }
    missing.push(item);
  }

  if (Object.keys(resultMap).length > 0) {
    onUpdate({ ...resultMap });
  }

  for (const item of missing) {
    if (signal?.aborted) break;
    const url = await fetchItunesArtwork(item.query, item.entity);
    if (url) {
      resultMap[item.key] = url;
      if (db) {
        await db.put('artworks', { key: item.key, url }).catch(() => {});
      }
      onUpdate({ ...resultMap });
    }
    await new Promise((r) => setTimeout(r, 160));
  }
}

export async function resolveTrackPreviewsBatch(
  tracks: { key: string; track: string; artist: string }[],
  onUpdate: (map: Record<string, string>) => void,
  signal?: AbortSignal
) {
  const resultMap: Record<string, string> = {};
  const missing: typeof tracks = [];

  const db = await getArtworkDb().catch(() => null);

  for (const t of tracks) {
    const cacheKey = `preview:${t.key}`;
    if (db) {
      const cached = await db.get('artworks', cacheKey);
      if (cached?.url) {
        resultMap[t.key] = cached.url;
        continue;
      }
    }
    missing.push(t);
  }

  if (Object.keys(resultMap).length > 0) {
    onUpdate({ ...resultMap });
  }

  for (const t of missing) {
    if (signal?.aborted) break;
    try {
      const url = `https://itunes.apple.com/search?term=${encodeURIComponent(`${t.track} ${t.artist}`)}&entity=song&limit=1`;
      const res = await fetch(url, { signal });
      if (res.ok) {
        const json = await res.json();
        const previewUrl: string | undefined = json.results?.[0]?.previewUrl;
        if (previewUrl) {
          resultMap[t.key] = previewUrl;
          if (db) {
            await db.put('artworks', { key: `preview:${t.key}`, url: previewUrl }).catch(() => {});
          }
          onUpdate({ ...resultMap });
        }
      }
    } catch {
      // Ignore abort / network errors
    }
    await new Promise((r) => setTimeout(r, 140));
  }
}

export interface DiscoveryTrack {
  track: string;
  artist: string;
  album: string;
  artworkUrl: string | null;
  previewUrl: string | null;
  reason: string;
  kind: 'new-artist' | 'deep-cut';
}

// Curated genre-adjacent peer artists for Signal 1 (New-to-You Artists matching user's Core Genres)
const GENRE_PEER_POOL: Record<string, string[]> = {
  'Classic & Hard Rock': ['Thin Lizzy', 'Rory Gallagher', 'Rival Sons', 'The Black Crowes', 'Free', 'Humble Pie'],
  'Alternative & Grunge': ['Soundgarden', 'Alice in Chains', 'Stone Temple Pilots', 'Temple of the Dog', 'Audioslave'],
  'Indie Rock & Post-Punk': ['Interpol', 'Bloc Party', 'Foals', 'Cage the Elephant', 'Two Door Cinema Club'],
  'Prog & Psychedelic Rock': ['Porcupine Tree', 'King Crimson', 'Khruangbin', 'Pond', 'Unknown Mortal Orchestra'],
  'Punk, Emo & Nu-Metal': ['Rise Against', 'Incubus', 'Deftones', 'Billy Talent', 'Papa Roach'],
  'House & Nu-Disco': ['L\'Impératrice', 'Jungle', 'Purple Disco Machine', 'Breakbot', 'Disclosure'],
  'Lo-Fi & Chillhop': ['Jinsang', 'Kupla', 'eevee', 'Nujabes', 'Idealism'],
  'R&B & Neo-Soul': ['FKJ', 'Anderson .Paak', 'Hiatus Kaiyote', 'Jordan Rakei', 'Steve Lacy'],
  'Country & Americana': ['Sturgill Simpson', 'Tyler Childers', 'Jason Isbell', 'Zach Bryan', 'Marcus King'],
  'Folk & Acoustic': ['Ben Howard', 'José González', 'Nick Drake', 'Fleet Foxes', 'Iron & Wine'],
  'Brazilian Rock': ['Skank', 'O Rappa', 'Nação Zumbi', 'Titãs', 'Paralamas do Sucesso'],
  'MPB & Bossa Nova': ['Seu Jorge', 'Tim Maia', 'Novos Baianos', 'Djavan', 'Gilberto Gil'],
};

export async function fetchDiscoveryPlaylist(
  seedArtists: { name: string; hours: number }[],
  knownTrackKeys: Set<string>,
  knownArtistNames: Set<string>,
  topCoreGenres: string[],
  signal?: AbortSignal
): Promise<DiscoveryTrack[]> {
  const results: DiscoveryTrack[] = [];
  const seenTracks = new Set<string>();

  // Signal 1A: 60% New-to-You Artists matched to the user's top Core Genres
  const newArtistSeeds: { name: string; genre: string }[] = [];
  for (const genre of topCoreGenres) {
    const peers = GENRE_PEER_POOL[genre] || [];
    for (const peer of peers) {
      if (!knownArtistNames.has(peer.toLowerCase())) {
        newArtistSeeds.push({ name: peer, genre });
      }
    }
  }

  for (const peer of newArtistSeeds.slice(0, 7)) {
    if (signal?.aborted || results.length >= 11) break;
    try {
      const url = `https://itunes.apple.com/search?term=${encodeURIComponent(peer.name)}&entity=song&limit=6`;
      const res = await fetch(url, { signal });
      if (!res.ok) continue;
      const json = await res.json();
      for (const item of json.results || []) {
        const trackName: string = item.trackName || '';
        const artistName: string = item.artistName || peer.name;
        const normKey = `${trackName.toLowerCase().trim()}|||${artistName.toLowerCase().trim()}`;
        const trackOnly = trackName.toLowerCase().replace(/\s*\(.*?\)\s*/g, '').trim();
        if (!trackName || seenTracks.has(normKey) || knownTrackKeys.has(normKey) || knownTrackKeys.has(trackOnly)) {
          continue;
        }
        seenTracks.add(normKey);
        results.push({
          track: trackName,
          artist: artistName,
          album: item.collectionName || '',
          artworkUrl: item.artworkUrl100 ? String(item.artworkUrl100).replace('100x100bb', '300x300bb') : null,
          previewUrl: item.previewUrl || null,
          reason: `New artist · Matches your ${peer.genre} DNA`,
          kind: 'new-artist',
        });
        break;
      }
    } catch {
      // Ignore network/abort
    }
    await new Promise((r) => setTimeout(r, 130));
  }

  // Signal 1B: 40% Unheard Deep Cuts from the user's favorite artists
  for (const seed of seedArtists.slice(0, 8)) {
    if (signal?.aborted || results.length >= 18) break;
    try {
      const url = `https://itunes.apple.com/search?term=${encodeURIComponent(seed.name)}&entity=song&limit=12`;
      const res = await fetch(url, { signal });
      if (!res.ok) continue;
      const json = await res.json();

      for (const item of json.results || []) {
        if (results.length >= 18) break;
        const trackName: string = item.trackName || '';
        const artistName: string = item.artistName || seed.name;
        const normKey = `${trackName.toLowerCase().trim()}|||${artistName.toLowerCase().trim()}`;
        const trackOnly = trackName.toLowerCase().replace(/\s*\(.*?\)\s*/g, '').trim();

        if (!trackName || seenTracks.has(normKey) || knownTrackKeys.has(normKey) || knownTrackKeys.has(trackOnly)) {
          continue;
        }
        seenTracks.add(normKey);
        results.push({
          track: trackName,
          artist: artistName,
          album: item.collectionName || '',
          artworkUrl: item.artworkUrl100 ? String(item.artworkUrl100).replace('100x100bb', '300x300bb') : null,
          previewUrl: item.previewUrl || null,
          reason: `Unheard deep cut · ${seed.hours}h on ${seed.name}`,
          kind: 'deep-cut',
        });
        break;
      }
    } catch {
      // Ignore abort / network errors
    }
    await new Promise((r) => setTimeout(r, 130));
  }

  return results;
}
