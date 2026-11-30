import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Compass, Copy, Disc3, Pause, Play, RefreshCw, Sparkles } from 'lucide-react';
import { fetchDiscoveryPlaylist, resolveTrackPreviewsBatch, type DiscoveryTrack } from '../engine/artworkService';
import type { AlbumStat, GenreResult, MusicDNAReport, NormalizedPlay } from '../types/musicdna';

interface AlbumsAndPlaylistsViewProps {
  report: MusicDNAReport;
  plays: NormalizedPlay[];
  artworkMap: Record<string, string>;
  genreMap: Record<string, GenreResult>;
}

function buildAlbumBlurb(album: AlbumStat, rank: number): string {
  if (rank === 0) {
    return `${album.hours}h clocked across ${album.uniqueTracks} tracks — your undisputed front-to-back comfort record.`;
  }
  if (album.uniqueTracks >= 8) {
    return `You explored ${album.uniqueTracks} deep cuts here (${album.validPlays} full plays) — zero-skip album energy.`;
  }
  return `${album.hours}h of pure replay value — the kind of record that never leaves your rotation.`;
}

export function AlbumsAndPlaylistsView({
  report,
  plays,
  artworkMap,
  genreMap,
}: AlbumsAndPlaylistsViewProps) {
  const [playlistTab, setPlaylistTab] = useState<'definitive' | 'explorer'>('definitive');
  const [discoveryTracks, setDiscoveryTracks] = useState<DiscoveryTrack[]>([]);
  const [loadingDiscovery, setLoadingDiscovery] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);
  const [copiedDefinitive, setCopiedDefinitive] = useState(false);
  const [playingUrl, setPlayingUrl] = useState<string | null>(null);
  const [previewMap, setPreviewMap] = useState<Record<string, string>>({});
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const { knownTrackKeys, knownArtistNames } = useMemo(() => {
    const trackSet = new Set<string>();
    const artistSet = new Set<string>();
    for (const p of plays) {
      if (p.mediaType !== 'music') continue;
      trackSet.add(`${p.track.toLowerCase().trim()}|||${p.artist.toLowerCase().trim()}`);
      trackSet.add(p.track.toLowerCase().replace(/\s*\(.*?\)\s*/g, '').trim());
      artistSet.add(p.artist.toLowerCase().trim());
    }
    return { knownTrackKeys: trackSet, knownArtistNames: artistSet };
  }, [plays]);

  const topCoreGenres = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of report.allTimeTopArtists.slice(0, 20)) {
      const cg = genreMap[a.name]?.coreGenre;
      if (cg) counts.set(cg, (counts.get(cg) || 0) + a.hours);
    }
    const sorted = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([g]) => g);
    return sorted.length > 0 ? sorted : ['Classic & Hard Rock', 'Alternative & Grunge', 'House & Nu-Disco'];
  }, [report.allTimeTopArtists, genreMap]);

  useEffect(() => {
    if (playlistTab !== 'explorer') return;
    if (discoveryTracks.length > 0 && refreshTick === 0) return;
    const controller = new AbortController();
    setLoadingDiscovery(true);
    const seeds = [
      ...report.recentTopArtists.slice(0, 5),
      ...report.allTimeTopArtists.slice(0, 5),
    ];
    fetchDiscoveryPlaylist(seeds, knownTrackKeys, knownArtistNames, topCoreGenres, controller.signal)
      .then((list) => setDiscoveryTracks(list))
      .finally(() => setLoadingDiscovery(false));
    return () => controller.abort();
  }, [playlistTab, refreshTick, discoveryTracks.length, report, knownTrackKeys, knownArtistNames, topCoreGenres]);

  useEffect(() => {
    if (report.definitivePlaylist.length === 0) return;
    const controller = new AbortController();
    const items = report.definitivePlaylist.map((t) => ({
      key: `${t.track}|||${t.artist}`,
      track: t.track,
      artist: t.artist,
    }));
    resolveTrackPreviewsBatch(items, setPreviewMap, controller.signal);
    return () => controller.abort();
  }, [report.definitivePlaylist]);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  const togglePreview = (url: string | null) => {
    if (!url) return;
    if (playingUrl === url) {
      audioRef.current?.pause();
      setPlayingUrl(null);
      return;
    }
    audioRef.current?.pause();
    const audio = new Audio(url);
    audio.volume = 0.6;
    audio.onended = () => setPlayingUrl(null);
    audio.play().catch(() => {});
    audioRef.current = audio;
    setPlayingUrl(url);
  };

  const handleCopyDefinitive = async () => {
    const lines = report.definitivePlaylist.map(
      (t, i) => `${i + 1}. ${t.track} — ${t.artist} [${t.eraTitle}]`
    );
    await navigator.clipboard.writeText(lines.join('\n'));
    setCopiedDefinitive(true);
    setTimeout(() => setCopiedDefinitive(false), 2000);
  };

  const totalEraHours = report.eras.reduce((s, e) => s + e.hours, 0) || 1;

  return (
    <div className="max-w-[1440px] mx-auto px-6 lg:px-14 py-12 space-y-12">
      {/* Part A: Albums Living Rent-Free */}
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="text-[10px] font-semibold tracking-[1.4px] text-[#d3ff62]">
            ACT 05 / RENT-FREE ALBUMS &amp; PLAYLISTS
          </div>
          <h1 className="text-[40px] sm:text-[48px] font-semibold tracking-[-2.4px] text-[#f6f6f0] leading-[1.1]">
            Records living rent-free in your head.
          </h1>
          <p className="text-[15px] text-[#a0a3ae]">
            The albums you play front-to-back, plus two custom playlists forged from your archive.
          </p>
        </div>

        {report.allTimeTopAlbums.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {report.allTimeTopAlbums.slice(0, 6).map((al, idx) => {
              const cover = artworkMap[`album:${al.album}|${al.artist}`];
              return (
                <div
                  key={`${al.album}-${al.artist}`}
                  className="rounded-[22px] bg-[#13151b]/90 backdrop-blur-md border border-[#2a2d35]/70 p-5 flex gap-4 items-start hover:border-[#d3ff62]/50 transition group"
                >
                  {cover ? (
                    <img
                      src={cover}
                      alt={al.album}
                      className="w-20 h-20 rounded-2xl object-cover border border-[#2a2d35] shrink-0 group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-2xl bg-[#252830] border border-[#2a2d35] flex items-center justify-center shrink-0">
                      <Disc3 className="w-7 h-7 text-[#a0a3ae]" />
                    </div>
                  )}
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex items-center gap-2 text-[10px] font-mono text-[#d3ff62]">
                      <span>#{String(idx + 1).padStart(2, '0')}</span>
                      <span className="text-[#a0a3ae]">· {al.hours}h</span>
                    </div>
                    <h3 className="text-[16px] font-semibold text-[#f6f6f0] truncate" title={al.album}>
                      {al.album}
                    </h3>
                    <div className="text-[12px] text-[#a0a3ae] truncate">{al.artist}</div>
                    <p className="text-[12px] text-[#a0a3ae]/90 leading-relaxed pt-1">
                      {buildAlbumBlurb(al, idx)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-[22px] bg-[#13151b] p-6 text-[13px] text-[#a0a3ae]">
            Album metadata is only included in Spotify Extended Streaming History.
          </div>
        )}
      </div>

      {/* Part B: Dual Playlist Studio */}
      <div className="rounded-[22px] bg-[#13151b]/90 backdrop-blur-md border border-[#2a2d35]/70 p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-[22px] font-semibold text-[#f6f6f0]">
              {playlistTab === 'definitive' ? 'The Definitive 30 (Era-Weighted)' : 'The Explorer Mix (Uncharted Cuts)'}
            </h2>
            <p className="text-[13px] text-[#a0a3ae]">
              {playlistTab === 'definitive'
                ? '30 signature tracks blended proportionally across every musical era you lived through.'
                : 'Fresh tracks by your favorite artists that have NEVER appeared in your listening history.'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {playlistTab === 'explorer' && (
              <button
                onClick={() => setRefreshTick((t) => t + 1)}
                disabled={loadingDiscovery}
                className="h-9 px-3.5 rounded-[16px] bg-[#252830] text-[#f6f6f0] text-[12px] font-medium inline-flex items-center gap-1.5 hover:bg-[#30343f] transition cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingDiscovery ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            )}
            <div className="flex items-center gap-1 bg-[#252830] p-1 rounded-[18px]">
              <button
                onClick={() => setPlaylistTab('definitive')}
                className={`px-4 py-1.5 rounded-[14px] text-[12px] font-medium inline-flex items-center gap-1.5 transition cursor-pointer ${
                  playlistTab === 'definitive' ? 'bg-[#d3ff62] text-[#090a0d]' : 'text-[#a0a3ae] hover:text-[#f6f6f0]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                Definitive 30
              </button>
              <button
                onClick={() => setPlaylistTab('explorer')}
                className={`px-4 py-1.5 rounded-[14px] text-[12px] font-medium inline-flex items-center gap-1.5 transition cursor-pointer ${
                  playlistTab === 'explorer' ? 'bg-[#d3ff62] text-[#090a0d]' : 'text-[#a0a3ae] hover:text-[#f6f6f0]'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                Explorer Mix
              </button>
            </div>
          </div>
        </div>

        {playlistTab === 'definitive' ? (
          <div className="space-y-5">
            {/* Era Proportion Bar */}
            <div className="space-y-2">
              <div className="flex h-2.5 w-full rounded-full overflow-hidden bg-[#252830]">
                {report.eras.map((e) => (
                  <div
                    key={e.id}
                    title={`${e.title} (${Math.round((e.hours / totalEraHours) * 100)}%)`}
                    style={{
                      width: `${(e.hours / totalEraHours) * 100}%`,
                      backgroundColor: e.accentColor,
                    }}
                  />
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#a0a3ae]">
                <div className="flex flex-wrap gap-3">
                  {report.eras.map((e) => (
                    <span key={e.id} className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: e.accentColor }} />
                      {e.subtitle} ({Math.round((e.hours / totalEraHours) * 100)}%)
                    </span>
                  ))}
                </div>
                <button
                  onClick={handleCopyDefinitive}
                  className="inline-flex items-center gap-1.5 text-[#d3ff62] hover:underline cursor-pointer"
                >
                  {copiedDefinitive ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedDefinitive ? 'Tracklist copied!' : 'Copy 30-track list'}
                </button>
              </div>
            </div>

            {/* 30 Tracks Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[520px] overflow-y-auto pr-1">
              {report.definitivePlaylist.map((t, i) => {
                const cover =
                  (t.album && artworkMap[`album:${t.album}|${t.artist}`]) ||
                  artworkMap[`artist:${t.artist}`];
                const previewUrl = previewMap[`${t.track}|||${t.artist}`] || null;
                const isPlaying = previewUrl !== null && playingUrl === previewUrl;
                return (
                  <div
                    key={`${t.track}-${t.artist}-${i}`}
                    className="flex items-center gap-3 p-3 rounded-2xl bg-[#090a0d] border border-[#2a2d35] hover:border-[#d3ff62]/40 transition"
                  >
                    <span className="text-[11px] font-mono text-[#a0a3ae] w-5 shrink-0">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    {cover ? (
                      <img src={cover} alt={t.track} className="w-10 h-10 rounded-lg object-cover shrink-0" />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-[#252830] flex items-center justify-center shrink-0">
                        <Disc3 className="w-4 h-4 text-[#a0a3ae]" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] font-medium text-[#f6f6f0] truncate">{t.track}</div>
                      <div className="text-[11px] text-[#a0a3ae] truncate">
                        {t.artist}
                        <span
                          className="ml-1.5 text-[10px] px-1.5 py-0.2 rounded-full font-medium"
                          style={{ backgroundColor: `${t.eraColor}22`, color: t.eraColor }}
                        >
                          {t.plays}×
                        </span>
                      </div>
                    </div>
                    {previewUrl && (
                      <button
                        onClick={() => togglePreview(previewUrl)}
                        title={isPlaying ? 'Pause 30s preview' : 'Play 30s preview'}
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition cursor-pointer ${
                          isPlaying
                            ? 'bg-[#d3ff62] text-[#090a0d]'
                            : 'bg-[#252830] text-[#f6f6f0] hover:bg-[#323642]'
                        }`}
                      >
                        {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {loadingDiscovery ? (
              <div className="py-12 text-center text-[13px] text-[#a0a3ae]">
                Digging through uncharted cuts from your favorite artists...
              </div>
            ) : discoveryTracks.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {discoveryTracks.map((d, i) => {
                  const isPlaying = playingUrl === d.previewUrl;
                  return (
                    <div
                      key={`${d.track}-${d.artist}-${i}`}
                      className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#090a0d] border border-[#2a2d35] hover:border-[#d3ff62]/50 transition"
                    >
                      {d.artworkUrl ? (
                        <img src={d.artworkUrl} alt={d.track} className="w-12 h-12 rounded-xl object-cover shrink-0" />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-[#252830] flex items-center justify-center shrink-0">
                          <Disc3 className="w-5 h-5 text-[#a0a3ae]" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="text-[13px] font-semibold text-[#f6f6f0] truncate">{d.track}</div>
                        <div className="text-[11px] text-[#a0a3ae] truncate">{d.artist}</div>
                        <div className="text-[10px] text-[#84cfcb] truncate mt-0.5">{d.reason}</div>
                      </div>
                      {d.previewUrl && (
                        <button
                          onClick={() => togglePreview(d.previewUrl)}
                          title={isPlaying ? 'Pause 30s preview' : 'Play 30s preview'}
                          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition cursor-pointer ${
                            isPlaying
                              ? 'bg-[#d3ff62] text-[#090a0d]'
                              : 'bg-[#252830] text-[#f6f6f0] hover:bg-[#323642]'
                          }`}
                        >
                          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-10 text-center text-[13px] text-[#a0a3ae]">
                Could not load external track previews right now.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
