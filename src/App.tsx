import { useEffect, useState } from 'react';
import { AlbumsAndPlaylistsView } from './components/AlbumsAndPlaylistsView';
import { DnaTodayView } from './components/DnaTodayView';
import { DiversityGenresView } from './components/DiversityGenresView';
import { ExplorerView } from './components/ExplorerView';
import { GravityWavesCanvas } from './components/GravityWavesCanvas';
import { HabitsCuriositiesView } from './components/HabitsCuriositiesView';
import { LandingImport } from './components/LandingImport';
import { MusicalErasView } from './components/MusicalErasView';
import { Navbar, type NavTab } from './components/Navbar';
import { RevealSection } from './components/RevealSection';
import { ShareModal } from './components/ShareModal';
import { TimeMachineView } from './components/TimeMachineView';
import { TutorialModal } from './components/TutorialModal';
import { createSampleReport } from './data/sampleDataset';
import { buildMusicDNAReport } from './engine/analyticsEngine';
import { resolveArtworksBatch } from './engine/artworkService';
import { enrichTopArtistsGenres } from './engine/genreTaxonomy';
import { parseSpotifyFiles } from './engine/spotifyParser';
import type { GenreResult, MusicDNAReport, NormalizedPlay } from './types/musicdna';

const SECTION_IDS: NavTab[] = ['dna', 'eras', 'diversity', 'habits', 'albums', 'timemachine', 'explorer'];

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('dna');
  const [plays, setPlays] = useState<NormalizedPlay[]>([]);
  const [report, setReport] = useState<MusicDNAReport | null>(null);
  const [showLanding, setShowLanding] = useState(true);
  const [progress, setProgress] = useState<{ pct: number; label: string } | null>(null);
  const [genreMap, setGenreMap] = useState<Record<string, GenreResult>>({});
  const [genreProgress, setGenreProgress] = useState({ resolved: 0, total: 0 });
  const [artworkMap, setArtworkMap] = useState<Record<string, string>>({});
  const [shareOpen, setShareOpen] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);

  // Progressive background genre + artwork lookup
  useEffect(() => {
    if (!report) return;
    const controller = new AbortController();
    const topNames = report.allTimeTopArtists.slice(0, 60).map((a) => a.name);
    enrichTopArtistsGenres(
      topNames,
      (map, resolved, total) => {
        setGenreMap(map);
        setGenreProgress({ resolved, total });
      },
      controller.signal
    );

    // Build artwork batch for top artists, era artists, roots matrix, and albums
    const artworkItems: { key: string; query: string; entity: 'album' | 'song' }[] = [];
    const seen = new Set<string>();
    const addArtist = (name: string) => {
      const key = `artist:${name}`;
      if (!seen.has(key)) {
        seen.add(key);
        artworkItems.push({ key, query: name, entity: 'album' });
      }
    };

    for (const a of [...report.recentTopArtists.slice(0, 8), ...report.allTimeTopArtists.slice(0, 8)]) {
      addArtist(a.name);
    }
    for (const era of report.eras) {
      for (const a of era.topArtists.slice(0, 5)) addArtist(a.name);
    }
    for (const a of [
      ...report.rootsMatrix.anchors.slice(0, 6),
      ...report.rootsMatrix.comets.slice(0, 6),
      ...report.rootsMatrix.rising.slice(0, 6),
    ]) {
      addArtist(a.name);
    }
    for (const al of report.allTimeTopAlbums.slice(0, 8)) {
      const key = `album:${al.album}|${al.artist}`;
      if (!seen.has(key)) {
        seen.add(key);
        artworkItems.push({ key, query: `${al.album} ${al.artist}`, entity: 'album' });
      }
    }
    for (const yr of report.yearRecaps) {
      for (const al of yr.topAlbums.slice(0, 6)) {
        const key = `album:${al.album}|${al.artist}`;
        if (!seen.has(key)) {
          seen.add(key);
          artworkItems.push({ key, query: `${al.album} ${al.artist}`, entity: 'album' });
        }
      }
    }
    resolveArtworksBatch(artworkItems, setArtworkMap, controller.signal);

    return () => controller.abort();
  }, [report]);

  // Scroll-spy for continuous vertical navigation
  useEffect(() => {
    if (!report || showLanding) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveTab(entry.target.id as NavTab);
          }
        }
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0.01 }
    );

    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [report, showLanding]);

  const handleFilesSelected = async (files: FileList) => {
    setProgress({ pct: 5, label: 'Initializing parser...' });
    const result = await parseSpotifyFiles(files, (pct, label) => {
      setProgress({ pct, label });
    });
    const built = buildMusicDNAReport(result.plays, {
      mode: result.mode,
      isSample: false,
      fileCount: result.fileCount,
      totalRawRecords: result.totalRawRecords,
    });
    setPlays(result.plays);
    setReport(built);
    setProgress(null);
    setShowLanding(true);
  };

  const handleLoadSample = () => {
    const sample = createSampleReport();
    setPlays(sample.plays);
    setReport(sample.report);
    setShowLanding(false);
    setActiveTab('dna');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTab = (tab: NavTab) => {
    setActiveTab(tab);
    const el = document.getElementById(tab);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleReset = () => {
    setReport(null);
    setPlays([]);
    setShowLanding(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isDashboard = Boolean(report) && !showLanding;

  return (
    <div className="min-h-screen bg-[#090a0d] text-[#f6f6f0] flex flex-col relative">
      {/* Permanent interactive gravity waves background (dimmed in content acts) */}
      <GravityWavesCanvas dimmed={isDashboard} />

      <Navbar
        activeTab={activeTab}
        hasReport={isDashboard}
        isSample={Boolean(report?.isSample)}
        onSelectTab={handleSelectTab}
        onReset={handleReset}
        onOpenTutorial={() => setTutorialOpen(true)}
        onShare={() => setShareOpen(true)}
        onLoadSample={handleLoadSample}
      />

      <main className="relative z-10 flex-1">
        {!isDashboard ? (
          <LandingImport
            report={report}
            progress={progress}
            onFilesSelected={handleFilesSelected}
            onLoadSample={handleLoadSample}
            onOpenTutorial={() => setTutorialOpen(true)}
            onContinue={() => {
              setShowLanding(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : (
          report && (
            <div className="divide-y divide-[#2a2d35]/50 pb-24 animate-page-in">
              <RevealSection id="dna">
                <DnaTodayView report={report} artworkMap={artworkMap} />
              </RevealSection>

              <RevealSection id="eras">
                <MusicalErasView report={report} artworkMap={artworkMap} />
              </RevealSection>

              <RevealSection id="diversity">
                <DiversityGenresView
                  report={report}
                  genreMap={genreMap}
                  genreProgress={genreProgress}
                  artworkMap={artworkMap}
                />
              </RevealSection>

              <RevealSection id="habits">
                <HabitsCuriositiesView report={report} />
              </RevealSection>

              <RevealSection id="albums">
                <AlbumsAndPlaylistsView
                  report={report}
                  plays={plays}
                  artworkMap={artworkMap}
                  genreMap={genreMap}
                />
              </RevealSection>

              <RevealSection id="timemachine">
                <TimeMachineView report={report} artworkMap={artworkMap} />
              </RevealSection>

              <RevealSection id="explorer">
                <ExplorerView plays={plays} report={report} />
              </RevealSection>
            </div>
          )
        )}
      </main>

      {shareOpen && report && (
        <ShareModal report={report} onClose={() => setShareOpen(false)} />
      )}

      {tutorialOpen && (
        <TutorialModal
          hasReport={isDashboard}
          onClose={() => setTutorialOpen(false)}
          onTrySample={handleLoadSample}
        />
      )}
    </div>
  );
}

export default App;
