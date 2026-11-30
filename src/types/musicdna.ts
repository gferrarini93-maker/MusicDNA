export type DataFormatMode = 'extended' | 'basic';
export type MediaFilter = 'music' | 'all';

export interface RawExtendedRecord {
  ts?: string;
  platform?: string | null;
  ms_played?: number | null;
  conn_country?: string | null;
  ip_addr?: string | null;
  master_metadata_track_name?: string | null;
  master_metadata_album_artist_name?: string | null;
  master_metadata_album_album_name?: string | null;
  spotify_track_uri?: string | null;
  episode_name?: string | null;
  episode_show_name?: string | null;
  spotify_episode_uri?: string | null;
  audiobook_title?: string | null;
  audiobook_uri?: string | null;
  audiobook_chapter_uri?: string | null;
  audiobook_chapter_title?: string | null;
  reason_start?: string | null;
  reason_end?: string | null;
  shuffle?: boolean | null;
  skipped?: boolean | null;
  offline?: boolean | null;
  incognito_mode?: boolean | null;
}

export interface RawBasicRecord {
  endTime?: string;
  artistName?: string;
  trackName?: string;
  msPlayed?: number;
}

export interface NormalizedPlay {
  tsMs: number;
  dateStr: string; // YYYY-MM-DD
  year: number;
  month: number; // 0-11
  hourLocal: number; // 0-23
  dayOfWeek: number; // 0-6 (Sun-Sat)
  msPlayed: number;
  isValidPlay: boolean;
  isSkip: boolean;
  mediaType: 'music' | 'podcast' | 'audiobook';
  track: string;
  artist: string;
  album: string | null;
  uri: string | null;
  country: string | null;
  platform: string | null;
  shuffle: boolean;
  offline: boolean;
  incognito: boolean;
  reasonStart: string | null;
  reasonEnd: string | null;
}

export interface GenreResult {
  artist: string;
  family: string;
  coreGenre: string;
  subgenres: string[];
  source: 'dictionary' | 'musicbrainz' | 'supabase' | 'fallback';
}

export interface ArtistStat {
  name: string;
  hours: number;
  plays: number;
  validPlays: number;
  skips: number;
  skipRate: number;
  yearsActive: number[];
  firstDate: string;
  lastDate: string;
  topTrack: string;
}

export interface TrackStat {
  track: string;
  artist: string;
  album: string | null;
  plays: number;
  validPlays: number;
  hours: number;
  firstDate: string;
}

export interface AlbumStat {
  album: string;
  artist: string;
  hours: number;
  validPlays: number;
  uniqueTracks: number;
}

export interface MusicalEra {
  id: string;
  title: string;
  subtitle: string;
  startYear: number;
  endYear: number;
  years: number[];
  hours: number;
  uniqueArtists: number;
  topArtists: { name: string; hours: number }[];
  signatureTrack: { track: string; artist: string; plays: number };
  primaryPlatform: string;
  survivalRatePct: number;
  accentColor: string;
}

export interface YearRecap {
  year: number;
  isPartial: boolean;
  hours: number;
  validPlays: number;
  totalPlays: number;
  uniqueArtists: number;
  uniqueTracks: number;
  entropyScore: number;
  longestStreakDays: number;
  clubName: string;
  clubRole: string;
  topArtists: ArtistStat[];
  topTracks: TrackStat[];
  topAlbums: AlbumStat[];
  artistRaceMonths: {
    month: string;
    totals: Record<string, number>;
  }[];
  phases: {
    label: string;
    months: string;
    vibeTitle: string;
    topArtist: string;
    hours: number;
  }[];
  quiz: {
    question: string;
    correctArtist: string;
    options: string[];
  } | null;
}

export interface EraBlendTrack {
  track: string;
  artist: string;
  album: string | null;
  plays: number;
  eraTitle: string;
  eraColor: string;
}

export interface MusicDNAReport {
  mode: DataFormatMode;
  isSample: boolean;
  fileCount: number;
  totalRawRecords: number;
  validMusicPlays: number;
  podcastPlays: number;
  audiobookPlays: number;
  minDate: string;
  maxDate: string;
  totalHours: number;
  equivalentDays: number;
  uniqueArtists: number;
  uniqueTracks: number;
  uniqueAlbums: number;
  countries: { code: string; plays: number; pct: number }[];
  platforms: { label: string; plays: number; firstYear: number; lastYear: number }[];
  allTimeTopTrack: TrackStat | null;
  allTimeTopAlbums: AlbumStat[];
  definitivePlaylist: EraBlendTrack[];
  allTimeTopArtists: ArtistStat[];
  recentTopArtists: ArtistStat[];
  dnaAxes: {
    diversity: number;
    loyalty: number;
    completion: number;
    albumMode: number;
    discovery: number;
  };
  archetype: {
    title: string;
    highlight: string;
    description: string;
    badge: string;
  };
  radarComparison: {
    axis: string;
    allTime: number;
    recent: number;
  }[];
  eras: MusicalEra[];
  turningPointYear: number | null;
  yearlyDiversity: {
    year: number;
    hours: number;
    uniqueArtists: number;
    uniqueTracks: number;
    entropyScore: number;
  }[];
  rootsMatrix: {
    anchors: ArtistStat[];
    comets: ArtistStat[];
    rising: ArtistStat[];
  };
  circadianGrid: number[][]; // 7 days x 24 hours
  listeningIntent: {
    sequentialPct: number;
    shufflePct: number;
    completionPct: number;
    skipRatePct: number;
    unskippableArtists: ArtistStat[];
    mostSkippedArtists: ArtistStat[];
  };
  curiosities: {
    cometTrack: { track: string; artist: string; peakMonth: string; peakPlays: number } | null;
    longestDay: { date: string; hours: number; plays: number } | null;
    incognitoPlays: number;
    offlinePlays: number;
  };
  yearRecaps: YearRecap[];
}
