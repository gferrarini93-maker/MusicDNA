import JSZip from 'jszip';
import type { DataFormatMode, NormalizedPlay, RawBasicRecord, RawExtendedRecord } from '../types/musicdna';

export interface ParseResult {
  plays: NormalizedPlay[];
  mode: DataFormatMode;
  fileCount: number;
  totalRawRecords: number;
}

export function cleanPlatformLabel(raw: string | null | undefined): string {
  if (!raw) return 'Other';
  const s = raw.toLowerCase();
  if (s.includes('ps4') || s.includes('scei')) return 'PlayStation 4';
  if (s.includes('ps5')) return 'PlayStation 5';
  if (s.includes('xbox')) return 'Xbox';
  if (s.includes('sm-g955')) return 'Samsung Galaxy S8+';
  if (s.includes('moto g(100)')) return 'Moto G100';
  if (s.includes('moto g(7)')) return 'Moto G7 Power';
  if (s.includes('iphone') || s.includes('ios')) return 'iOS';
  if (s.includes('android')) return 'Android';
  if (s.includes('windows')) return 'Windows';
  if (s.includes('os x') || s.includes('mac')) return 'macOS';
  if (s.includes('linux')) return 'Linux';
  if (s.includes('web_player') || s.includes('web')) return 'Web Player';
  if (s === 'not_applicable') return 'Connected / Cast';
  return raw.slice(0, 24);
}

function normalizeExtended(rec: RawExtendedRecord): NormalizedPlay | null {
  if (!rec.ts) return null;
  const d = new Date(rec.ts);
  if (Number.isNaN(d.getTime())) return null;

  const msPlayed = rec.ms_played ?? 0;
  let mediaType: 'music' | 'podcast' | 'audiobook' = 'music';
  let track = rec.master_metadata_track_name ?? '';
  let artist = rec.master_metadata_album_artist_name ?? '';
  let album = rec.master_metadata_album_album_name ?? null;
  let uri = rec.spotify_track_uri ?? null;

  if (!track && rec.episode_name) {
    mediaType = 'podcast';
    track = rec.episode_name;
    artist = rec.episode_show_name || 'Unknown Podcast';
    album = rec.episode_show_name ?? null;
    uri = rec.spotify_episode_uri ?? null;
  } else if (!track && rec.audiobook_title) {
    mediaType = 'audiobook';
    track = rec.audiobook_chapter_title || rec.audiobook_title;
    artist = rec.audiobook_title;
    album = rec.audiobook_title;
    uri = rec.audiobook_uri ?? null;
  }

  if (!track || !artist) return null;

  const reasonEnd = rec.reason_end ?? null;
  const isValidPlay = msPlayed >= 30000 || reasonEnd === 'trackdone';
  const isSkip = Boolean(rec.skipped) || (!isValidPlay && reasonEnd === 'fwdbtn');

  return {
    tsMs: d.getTime(),
    dateStr: d.toISOString().slice(0, 10),
    year: d.getFullYear(),
    month: d.getMonth(),
    hourLocal: d.getHours(),
    dayOfWeek: d.getDay(),
    msPlayed,
    isValidPlay,
    isSkip,
    mediaType,
    track,
    artist,
    album,
    uri,
    country: rec.conn_country ?? null,
    platform: cleanPlatformLabel(rec.platform),
    shuffle: Boolean(rec.shuffle),
    offline: Boolean(rec.offline),
    incognito: Boolean(rec.incognito_mode),
    reasonStart: rec.reason_start ?? null,
    reasonEnd,
  };
}

function normalizeBasic(rec: RawBasicRecord): NormalizedPlay | null {
  if (!rec.endTime || !rec.trackName || !rec.artistName) return null;
  const d = new Date(rec.endTime.replace(' ', 'T') + ':00Z');
  if (Number.isNaN(d.getTime())) return null;
  const msPlayed = rec.msPlayed ?? 0;

  return {
    tsMs: d.getTime(),
    dateStr: d.toISOString().slice(0, 10),
    year: d.getFullYear(),
    month: d.getMonth(),
    hourLocal: d.getHours(),
    dayOfWeek: d.getDay(),
    msPlayed,
    isValidPlay: msPlayed >= 30000,
    isSkip: msPlayed < 30000,
    mediaType: 'music',
    track: rec.trackName,
    artist: rec.artistName,
    album: null,
    uri: null,
    country: null,
    platform: null,
    shuffle: false,
    offline: false,
    incognito: false,
    reasonStart: null,
    reasonEnd: null,
  };
}

export async function parseSpotifyFiles(
  files: FileList | File[],
  onProgress?: (pct: number, label: string) => void
): Promise<ParseResult> {
  const jsonPayloads: { name: string; text: string }[] = [];
  const fileArray = Array.from(files);

  onProgress?.(10, 'Scanning selected files...');

  for (const file of fileArray) {
    const lower = file.name.toLowerCase();
    if (lower.endsWith('.zip')) {
      onProgress?.(20, `Extracting ${file.name}...`);
      const zip = await JSZip.loadAsync(file);
      const entries = Object.values(zip.files).filter(
        (entry) => !entry.dir && entry.name.toLowerCase().endsWith('.json') && entry.name.includes('Streaming')
      );
      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        const text = await entry.async('string');
        jsonPayloads.push({ name: entry.name, text });
        onProgress?.(20 + Math.round(((i + 1) / Math.max(1, entries.length)) * 35), `Reading ${entry.name.split('/').pop()}...`);
      }
    } else if (lower.endsWith('.json')) {
      const text = await file.text();
      jsonPayloads.push({ name: file.name, text });
    }
  }

  let mode: DataFormatMode = 'basic';
  const plays: NormalizedPlay[] = [];
  let totalRawRecords = 0;

  for (let i = 0; i < jsonPayloads.length; i++) {
    const { name, text } = jsonPayloads[i];
    onProgress?.(55 + Math.round(((i + 1) / Math.max(1, jsonPayloads.length)) * 35), `Parsing ${name.split('/').pop()}...`);
    try {
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) continue;
      totalRawRecords += parsed.length;

      for (const row of parsed) {
        if ('master_metadata_track_name' in row || 'ts' in row) {
          mode = 'extended';
          const norm = normalizeExtended(row as RawExtendedRecord);
          if (norm) plays.push(norm);
        } else if ('endTime' in row && 'artistName' in row) {
          const norm = normalizeBasic(row as RawBasicRecord);
          if (norm) plays.push(norm);
        }
      }
    } catch {
      // Skip malformed JSON files gracefully
    }
  }

  plays.sort((a, b) => a.tsMs - b.tsMs);
  onProgress?.(100, 'Complete!');

  return {
    plays,
    mode,
    fileCount: jsonPayloads.length,
    totalRawRecords,
  };
}
