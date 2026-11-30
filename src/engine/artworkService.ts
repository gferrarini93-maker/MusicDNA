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

  // Fetch missing items in small batches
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
    await new Promise((r) => setTimeout(r, 180));
  }
}
