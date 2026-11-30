import { useEffect, useState } from 'react';
import { DnaTodayView } from './components/DnaTodayView';
import { DiversityGenresView } from './components/DiversityGenresView';
import { ExplorerView } from './components/ExplorerView';
import { HabitsCuriositiesView } from './components/HabitsCuriositiesView';
import { LandingImport } from './components/LandingImport';
import { MusicalErasView } from './components/MusicalErasView';
import { Navbar, type NavTab } from './components/Navbar';
import { ShareModal } from './components/ShareModal';
import { TimeMachineView } from './components/TimeMachineView';
import { createSampleReport } from './data/sampleDataset';
import { buildMusicDNAReport } from './engine/analyticsEngine';
import { enrichTopArtistsGenres } from './engine/genreTaxonomy';
import { parseSpotifyFiles } from './engine/spotifyParser';
import type { GenreResult, MusicDNAReport, NormalizedPlay } from './types/musicdna';

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('import');
  const [plays, setPlays] = useState<NormalizedPlay[]>([]);
  const [report, setReport] = useState<MusicDNAReport | null>(null);
  const [progress, setProgress] = useState<{ pct: number; label: string } | null>(null);
  const [genreMap, setGenreMap] = useState<Record<string, GenreResult>>({});
  const [genreProgress, setGenreProgress] = useState({ resolved: 0, total: 0 });
  const [shareOpen, setShareOpen] = useState(false);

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
    return () => controller.abort();
  }, [report]);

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
  };

  const handleLoadSample = () => {
    const sample = createSampleReport();
    setPlays(sample.plays);
    setReport(sample.report);
    setActiveTab('dna');
  };

  return (
    <div className="min-h-screen bg-[#090a0d] text-[#f6f6f0] flex flex-col">
      <Navbar
        activeTab={activeTab}
        hasReport={Boolean(report)}
        onSelectTab={setActiveTab}
        onShare={() => setShareOpen(true)}
        onLoadSample={handleLoadSample}
      />

      <main className="flex-1">
        {activeTab === 'import' || !report ? (
          <LandingImport
            report={report}
            progress={progress}
            onFilesSelected={handleFilesSelected}
            onLoadSample={handleLoadSample}
            onContinue={() => setActiveTab('dna')}
          />
        ) : activeTab === 'dna' ? (
          <DnaTodayView report={report} />
        ) : activeTab === 'eras' ? (
          <MusicalErasView report={report} />
        ) : activeTab === 'diversity' ? (
          <DiversityGenresView
            report={report}
            genreMap={genreMap}
            genreProgress={genreProgress}
          />
        ) : activeTab === 'habits' ? (
          <HabitsCuriositiesView report={report} />
        ) : activeTab === 'timemachine' ? (
          <TimeMachineView report={report} />
        ) : (
          <ExplorerView plays={plays} report={report} />
        )}
      </main>

      {shareOpen && report && (
        <ShareModal report={report} onClose={() => setShareOpen(false)} />
      )}
    </div>
  );
}

export default App;
