import { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FolderOpen,
  Heart,
  HelpCircle,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import type { MusicDNAReport } from '../types/musicdna';

interface LandingImportProps {
  report: MusicDNAReport | null;
  progress: { pct: number; label: string } | null;
  onFilesSelected: (files: FileList) => void;
  onLoadSample: () => void;
  onContinue: () => void;
}

const TUTORIAL_STEPS = [
  {
    kicker: 'STEP 01 / EXPORT YOUR DATA',
    title: 'Request your Spotify Extended History',
    description:
      'Go to spotify.com/account/privacy, scroll to "Download your data", and select Extended Streaming History. Spotify emails you a .zip containing your full listening timeline.',
    highlights: [
      'Supports full multi-year Extended History (.zip or .json)',
      'Also supports 1-year Basic Account Data in Lite Mode',
      '100% client-side: raw history & IP addresses never leave your browser',
    ],
  },
  {
    kicker: 'STEP 02 / IDENTITY & ERAS',
    title: 'Uncover your Sonic Archetype & Eras',
    description:
      'GrooveDNA analyzes every valid play (>30s), filters out accidental skips, and segments your timeline into distinct musical eras with turning points.',
    highlights: [
      'Dynamic 5-Axis DNA Helix (Diversity, Loyalty, Completion, Album Mode, Discovery)',
      'Last 12 Months vs. All-Time radar comparison',
      'Survival rate showing how much of each era still lives in your rotation today',
    ],
  },
  {
    kicker: 'STEP 03 / GENRES, HABITS & TIME MACHINE',
    title: '3-Tier Genres, Habits & Yearly Recaps',
    description:
      'Explore a 30-genre taxonomy, your 24h circadian rhythm, skip DNA, and interactive yearly recaps for every single year of your account.',
    highlights: [
      'Cumulative Jan → Dec Artist Race & Top Albums per year',
      'Nostalgia Quiz, Behavioral Clubs & Longest Listening Streak',
      'Export a 9:16 PNG card or compare any two years side-by-side',
    ],
  },
];

export function LandingImport({
  report,
  progress,
  onFilesSelected,
  onLoadSample,
  onContinue,
}: LandingImportProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files?.length) {
      onFilesSelected(e.dataTransfer.files);
    }
  };

  const step = TUTORIAL_STEPS[stepIdx];

  return (
    <div
      className="relative min-h-[calc(100vh-88px)] flex items-center justify-center px-6 py-12 overflow-hidden"
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      {/* Drag Overlay */}
      {dragging && (
        <div className="fixed inset-0 z-40 bg-[#090a0d]/85 backdrop-blur-sm border-2 border-dashed border-[#d3ff62] m-4 rounded-3xl flex flex-col items-center justify-center pointer-events-none">
          <Upload className="w-10 h-10 text-[#d3ff62] mb-3" />
          <div className="text-[22px] font-semibold text-[#f6f6f0]">
            Drop your Spotify .zip or .json files
          </div>
          <div className="text-[13px] text-[#a0a3ae] mt-1">
            Processed 100% locally in your browser
          </div>
        </div>
      )}

      {/* Center Stage */}
      <div className="relative z-10 w-full max-w-3xl mx-auto">
        {report && !progress ? (
          /* 00b · Import Review Card */
          <div className="rounded-[24px] bg-[#13151b]/90 backdrop-blur-md border border-[#2a2d35] p-8 sm:p-10 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold tracking-[1.2px] text-[#d3ff62]">
                00B / IMPORT REVIEW &amp; DATA MODES
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] px-3 py-1 rounded-full bg-[#22271b] text-[#d3ff62]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {report.mode === 'extended' ? 'Extended History' : 'Basic Mode (Lite)'}
              </span>
            </div>

            <div className="space-y-1">
              <h2 className="text-[30px] font-semibold tracking-[-1px] text-[#f6f6f0]">
                {report.isSample ? 'Sample Dataset Ready' : 'Your Export is Ready'}
              </h2>
              <p className="text-[13px] text-[#a0a3ae]">
                {report.fileCount} files parsed · {report.minDate} → {report.maxDate}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="rounded-2xl bg-[#090a0d] border border-[#2a2d35] p-4">
                <div className="text-[11px] text-[#a0a3ae]">Raw records</div>
                <div className="text-[22px] font-semibold text-[#f6f6f0] mt-1">
                  {report.totalRawRecords.toLocaleString()}
                </div>
              </div>
              <div className="rounded-2xl bg-[#090a0d] border border-[#2a2d35] p-4">
                <div className="text-[11px] text-[#a0a3ae]">Valid music plays</div>
                <div className="text-[22px] font-semibold text-[#d3ff62] mt-1">
                  {report.validMusicPlays.toLocaleString()}
                </div>
              </div>
              <div className="rounded-2xl bg-[#090a0d] border border-[#2a2d35] p-4">
                <div className="text-[11px] text-[#a0a3ae]">Listening hours</div>
                <div className="text-[22px] font-semibold text-[#f6f6f0] mt-1">
                  {report.totalHours.toLocaleString()}h
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={onContinue}
                className="flex-1 h-12 rounded-[16px] bg-[#d3ff62] text-[#090a0d] font-semibold text-[14px] hover:brightness-95 transition cursor-pointer"
              >
                Enter GrooveDNA →
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="h-12 px-5 rounded-[16px] bg-[#252830] text-[#f6f6f0] text-[13px] font-medium hover:bg-[#30343f] transition cursor-pointer"
              >
                Upload another
              </button>
            </div>
          </div>
        ) : (
          /* Minimalist Antigravity-Inspired Hero */
          <div className="text-center space-y-8">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#13151b]/85 border border-[#2a2d35] text-[10px] font-semibold tracking-[1.2px] text-[#d3ff62] backdrop-blur-sm">
              SPOTIFY STREAMING ARCHIVE ANALYZER
            </div>

            <div className="space-y-4">
              <h1 className="text-[48px] sm:text-[68px] font-semibold leading-[1.03] tracking-[-2.6px] text-[#f6f6f0]">
                GrooveDNA.
                <br />
                <span className="text-[#d3ff62]">You, but musically.</span>
              </h1>
              <p className="text-[15px] sm:text-[17px] text-[#a0a3ae] max-w-xl mx-auto leading-relaxed">
                Drop your Spotify export to uncover your musical eras, genre diversity, and hidden listening habits — 100% locally in your browser.
              </p>
            </div>

            {progress ? (
              <div className="max-w-md mx-auto rounded-2xl bg-[#13151b]/90 border border-[#2a2d35] p-5 space-y-2.5 text-left">
                <div className="flex justify-between text-[12px]">
                  <span className="text-[#d3ff62] font-medium">{progress.label}</span>
                  <span className="text-[#a0a3ae] font-mono">{progress.pct}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#252830] overflow-hidden">
                  <div
                    className="h-full bg-[#d3ff62] transition-all duration-300"
                    style={{ width: `${progress.pct}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="h-12 px-7 rounded-[24px] bg-[#d3ff62] text-[#090a0d] text-[14px] font-semibold inline-flex items-center gap-2 hover:brightness-95 transition cursor-pointer shadow-lg shadow-[#d3ff62]/15"
                  >
                    <Upload className="w-4 h-4" />
                    Import your data
                  </button>

                  <button
                    onClick={() => {
                      setStepIdx(0);
                      setTutorialOpen(true);
                    }}
                    className="h-12 px-6 rounded-[24px] bg-[#13151b]/90 border border-[#2a2d35] text-[#f6f6f0] text-[14px] font-medium inline-flex items-center gap-2 hover:border-[#d3ff62]/60 transition cursor-pointer backdrop-blur-sm"
                  >
                    <HelpCircle className="w-4 h-4 text-[#d3ff62]" />
                    How it works
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-5 text-[12px] text-[#a0a3ae] pt-1">
                  <button
                    onClick={() => folderInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 hover:text-[#f6f6f0] transition cursor-pointer"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    Select folder
                  </button>
                  <span>·</span>
                  <button
                    onClick={onLoadSample}
                    className="inline-flex items-center gap-1.5 text-[#d3ff62] hover:underline transition cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Explore Sample Data ↗
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-col items-center gap-1.5 pt-4">
              <div className="inline-flex items-center gap-2 text-[11px] text-[#a0a3ae]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#d3ff62]" />
                <span>Zero server upload · Extended ZIP or Basic JSON supported</span>
              </div>
              <div className="inline-flex items-center gap-2 text-[11px] text-[#a0a3ae]">
                <Heart className="w-3.5 h-3.5 text-[#d3ff62]" />
                <span>Built by an enthusiast. With love. For free.</span>
              </div>
            </div>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept=".zip,.json"
          multiple
          className="hidden"
          onChange={(e) => e.target.files?.length && onFilesSelected(e.target.files)}
        />
        <input
          ref={folderInputRef}
          type="file"
          webkitdirectory=""
          multiple
          className="hidden"
          onChange={(e) => e.target.files?.length && onFilesSelected(e.target.files)}
        />
      </div>

      {/* Interactive Tutorial & Features Modal */}
      {tutorialOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-[24px] bg-[#13151b] border border-[#2a2d35] p-7 sm:p-8 space-y-6 relative shadow-2xl">
            <button
              onClick={() => setTutorialOpen(false)}
              className="absolute top-5 right-5 text-[#a0a3ae] hover:text-[#f6f6f0] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2">
              <div className="text-[10px] font-semibold tracking-[1.2px] text-[#d3ff62]">
                {step.kicker}
              </div>
              <h2 className="text-[26px] font-semibold tracking-[-0.8px] text-[#f6f6f0] leading-snug">
                {step.title}
              </h2>
              <p className="text-[13px] text-[#a0a3ae] leading-relaxed">
                {step.description}
              </p>
            </div>

            <div className="rounded-2xl bg-[#090a0d] border border-[#2a2d35] p-4 space-y-2.5 text-[12px] text-[#f6f6f0]">
              {step.highlights.map((h) => (
                <div key={h} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#d3ff62] mt-1.5 shrink-0" />
                  <span>{h}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2">
              {/* Step dots */}
              <div className="flex items-center gap-1.5">
                {TUTORIAL_STEPS.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setStepIdx(i)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      i === stepIdx ? 'w-6 bg-[#d3ff62]' : 'w-2 bg-[#252830]'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                {stepIdx > 0 && (
                  <button
                    onClick={() => setStepIdx(stepIdx - 1)}
                    className="h-10 px-4 rounded-[14px] bg-[#252830] text-[#f6f6f0] text-[12px] font-medium inline-flex items-center gap-1.5 hover:bg-[#30343f] cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back
                  </button>
                )}
                {stepIdx < TUTORIAL_STEPS.length - 1 ? (
                  <button
                    onClick={() => setStepIdx(stepIdx + 1)}
                    className="h-10 px-5 rounded-[14px] bg-[#d3ff62] text-[#090a0d] text-[12px] font-semibold inline-flex items-center gap-1.5 hover:brightness-95 cursor-pointer"
                  >
                    Next
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setTutorialOpen(false);
                      onLoadSample();
                    }}
                    className="h-10 px-5 rounded-[14px] bg-[#d3ff62] text-[#090a0d] text-[12px] font-semibold inline-flex items-center gap-1.5 hover:brightness-95 cursor-pointer"
                  >
                    Try Sample Data ↗
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
