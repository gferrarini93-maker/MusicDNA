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

export interface DiscoveryTrack {
  track: string;
  artist: string;
  album: string;
  artworkUrl: string | null;
  previewUrl: string | null;
  reason: string;
}

export async function fetchDiscoveryPlaylist(
  seedArtists: { name: string; hours: number }[],
  knownTrackKeys: Set<string>,
  signal?: AbortSignal
): Promise<DiscoveryTrack[]> {
  const results: DiscoveryTrack[] = [];
  const seenTracks = new Set<string>();

  for (const seed of seedArtists.slice(0, 10)) {
    if (signal?.aborted || results.length >= 18) break;
    try {
      const url = `https://itunes.apple.com/search?term=${encodeURIComponent(seed.name)}&entity=song&limit=12`;
      const res = await fetch(url, { signal });
      if (!res.ok) continue;
      const json = await res.json();
      let addedForArtist = 0;

      for (const item of json.results || []) {
        if (addedForArtist >= 2 || results.length >= 18) break;
        const trackName: string = item.trackName || '';
        const artistName: string = item.artistName || seed.name;
        const normKey = `${trackName.toLowerCase().trim()}|||${artistName.toLowerCase().trim()}`;
        const trackOnly = trackName.toLowerCase().replace(/\s*\(.*?\)\s*/g, '').trim();

        if (!trackName || seenTracks.has(normKey) || knownTrackKeys.has(normKey) || knownTrackKeys.has(trackOnly)) {
          continue;
        }
        seenTracks.add(normKey);
        addedForArtist += 1;
        results.push({
          track: trackName,
          artist: artistName,
          album: item.collectionName || '',
          artworkUrl: item.artworkUrl100 ? String(item.artworkUrl100).replace('100x100bb', '300x300bb') : null,
          previewUrl: item.previewUrl || null,
          reason: `Deep cut for your ${seed.hours}h ${seed.name} rotation`,
        });
      }
    } catch {
      // Ignore abort / network errors
    }
    await new Promise((r) => setTimeout(r, 150));
  }

  return results;
}
