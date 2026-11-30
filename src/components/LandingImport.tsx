import { useRef, useState } from 'react';
import {
  CheckCircle2,
  FolderOpen,
  Heart,
  HelpCircle,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react';
import type { MusicDNAReport } from '../types/musicdna';

interface LandingImportProps {
  report: MusicDNAReport | null;
  progress: { pct: number; label: string } | null;
  onFilesSelected: (files: FileList) => void;
  onLoadSample: () => void;
  onOpenTutorial: () => void;
  onContinue: () => void;
}

export function LandingImport({
  report,
  progress,
  onFilesSelected,
  onLoadSample,
  onOpenTutorial,
  onContinue,
}: LandingImportProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files?.length) {
      onFilesSelected(e.dataTransfer.files);
    }
  };

  return (
    <div
      className="relative min-h-[calc(100vh-80px)] flex items-center justify-center px-6 py-12 overflow-hidden animate-page-in"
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
          <div className="animate-modal-in rounded-[24px] bg-[#13151b]/90 backdrop-blur-md border border-[#2a2d35] p-8 sm:p-10 space-y-6 shadow-2xl">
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
                    className="h-12 px-7 rounded-[24px] bg-[#d3ff62] text-[#090a0d] text-[14px] font-semibold inline-flex items-center gap-2 hover:brightness-95 active:scale-[0.98] transition cursor-pointer shadow-lg shadow-[#d3ff62]/15"
                  >
                    <Upload className="w-4 h-4" />
                    Import your data
                  </button>

                  <button
                    onClick={onLoadSample}
                    className="h-12 px-6 rounded-[24px] bg-[#22271b]/90 border border-[#d3ff62]/40 text-[#d3ff62] text-[14px] font-medium inline-flex items-center gap-2 hover:bg-[#2a3120] active:scale-[0.98] transition cursor-pointer backdrop-blur-sm"
                  >
                    <Sparkles className="w-4 h-4" />
                    Explore Sample Data ↗
                  </button>

                  <button
                    onClick={onOpenTutorial}
                    className="h-12 px-6 rounded-[24px] bg-[#13151b]/90 border border-[#2a2d35] text-[#f6f6f0] text-[14px] font-medium inline-flex items-center gap-2 hover:border-[#d3ff62]/60 active:scale-[0.98] transition cursor-pointer backdrop-blur-sm"
                  >
                    <HelpCircle className="w-4 h-4 text-[#d3ff62]" />
                    How it works
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-4 text-[12px] text-[#a0a3ae] pt-1">
                  <button
                    onClick={() => folderInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 hover:text-[#f6f6f0] transition cursor-pointer"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    Or select a folder directly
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
    </div>
  );
}
