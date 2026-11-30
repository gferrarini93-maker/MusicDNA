import { useRef, useState } from 'react';
import { FolderOpen, Upload, ShieldCheck, Sparkles, CheckCircle2 } from 'lucide-react';
import type { MusicDNAReport } from '../types/musicdna';

interface LandingImportProps {
  report: MusicDNAReport | null;
  progress: { pct: number; label: string } | null;
  onFilesSelected: (files: FileList) => void;
  onLoadSample: () => void;
  onContinue: () => void;
}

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

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files?.length) {
      onFilesSelected(e.dataTransfer.files);
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 lg:px-14 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Column */}
        <div className="lg:col-span-6 space-y-8">
          <div className="inline-flex items-center px-3 py-1.5 rounded-full bg-[#13151b] border border-[#2a2d35] text-[10px] font-semibold tracking-[1.2px] text-[#d3ff62]">
            01 / FIND YOUR FREQUENCY
          </div>

          <div className="space-y-4">
            <h1 className="text-[44px] sm:text-[56px] font-semibold leading-[1.08] tracking-[-2.4px] text-[#f6f6f0]">
              Decode your
              <br />
              sonic DNA.
            </h1>
            <p className="text-[15px] text-[#a0a3ae] max-w-lg leading-relaxed">
              A decade of listening. A fingerprint only you could make. Bring your Spotify export and explore every era, obsession, and turning point.
            </p>
          </div>

          {/* 3 Steps */}
          <div className="space-y-5 pt-2">
            {[
              {
                num: '01',
                title: 'Bring your listening history',
                desc: 'Drop a ZIP, a folder, or multiple Spotify JSON files.',
              },
              {
                num: '02',
                title: 'Your story starts locally',
                desc: 'Your history is processed right in your browser.',
              },
              {
                num: '03',
                title: 'Explore every chapter',
                desc: 'Identity, eras, genres, habits, and yearly recaps.',
              },
            ].map((s) => (
              <div key={s.num} className="flex items-start gap-4">
                <div className="w-9 h-9 rounded-xl bg-[#13151b] border border-[#2a2d35] flex items-center justify-center text-[12px] font-medium text-[#d3ff62] shrink-0">
                  {s.num}
                </div>
                <div>
                  <div className="text-[15px] font-medium text-[#f6f6f0]">{s.title}</div>
                  <div className="text-[13px] text-[#a0a3ae]">{s.desc}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Dropzone Card */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`rounded-[22px] p-6 border transition ${
              dragging
                ? 'bg-[#22271b] border-[#d3ff62]'
                : 'bg-[#13151b] border-[#2a2d35] hover:border-[#3d424d]'
            }`}
          >
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl bg-[#22271b] text-[#d3ff62] flex items-center justify-center shrink-0">
                <Upload className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="text-[17px] font-semibold text-[#f6f6f0]">
                  Drop your listening history here
                </div>
                <div className="text-[13px] text-[#a0a3ae]">
                  ZIP · folder · multiple JSON files
                </div>
              </div>
            </div>

            {progress ? (
              <div className="mt-5 space-y-2">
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
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="h-11 px-5 rounded-[14px] bg-[#d3ff62] text-[#090a0d] text-[13px] font-semibold hover:brightness-95 transition cursor-pointer"
                >
                  Choose export ↑
                </button>
                <button
                  onClick={() => folderInputRef.current?.click()}
                  className="h-11 px-4 rounded-[14px] bg-[#252830] text-[#f6f6f0] text-[13px] font-medium hover:bg-[#2f333d] transition inline-flex items-center gap-2 cursor-pointer"
                >
                  <FolderOpen className="w-4 h-4 text-[#a0a3ae]" />
                  Choose folder
                </button>
                <span className="text-[11px] text-[#a0a3ae] ml-auto">Extended or Basic</span>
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

          <div className="flex items-center gap-2 text-[12px] text-[#a0a3ae]">
            <ShieldCheck className="w-4 h-4 text-[#d3ff62] shrink-0" />
            <span>
              100% client-side history processing. Raw history and IP addresses never leave your browser.
            </span>
          </div>
        </div>

        {/* Right Column: Spectral Preview Card OR 00b Import Review */}
        <div className="lg:col-span-6">
          {report ? (
            <div className="rounded-[22px] bg-[#13151b] border border-[#2a2d35] p-8 space-y-6">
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
                <h2 className="text-[28px] font-semibold tracking-[-1px] text-[#f6f6f0]">
                  {report.isSample ? 'Sample Dataset Loaded' : 'Your Export is Ready'}
                </h2>
                <p className="text-[13px] text-[#a0a3ae]">
                  {report.fileCount} files parsed · {report.minDate} → {report.maxDate}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2">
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

              <div className="rounded-2xl bg-[#090a0d] border border-[#2a2d35] p-4 text-[12px] text-[#a0a3ae] space-y-1.5">
                <div className="text-[#f6f6f0] font-medium">Privacy &amp; Noise Filtering Applied</div>
                <p>
                  • IP addresses were stripped in memory and never stored.
                </p>
                <p>
                  • Short skips (&lt; 30s) were separated from valid plays so your Top Tracks stay accurate.
                </p>
                {report.podcastPlays > 0 && (
                  <p>• {report.podcastPlays.toLocaleString()} podcast episodes isolated from music stats.</p>
                )}
              </div>

              <button
                onClick={onContinue}
                className="w-full h-12 rounded-[16px] bg-[#d3ff62] text-[#090a0d] font-semibold text-[14px] hover:brightness-95 transition cursor-pointer"
              >
                Enter Your Music DNA →
              </button>
            </div>
          ) : (
            <div className="rounded-[22px] bg-[#13151b] border border-[#2a2d35] p-8 sm:p-10 min-h-[540px] flex flex-col justify-between relative overflow-hidden">
              <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#d3ff62]/10 blur-3xl pointer-events-none" />
              <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#b7a0ff]/10 blur-3xl pointer-events-none" />

              <div className="relative z-10 flex items-center justify-between">
                <span className="text-[10px] font-semibold tracking-[1.2px] text-[#a0a3ae]">
                  EVERY PLAY LEAVES A FINGERPRINT
                </span>
                <span className="px-3 py-1 rounded-full bg-[#22271b] text-[#d3ff62] text-[10px] font-semibold tracking-[1px]">
                  A PREVIEW OF YOU
                </span>
              </div>

              {/* Spectral Frequency Rings SVG */}
              <div className="relative z-10 my-8 flex flex-col items-center justify-center text-center space-y-4">
                <svg viewBox="0 0 360 140" className="w-full max-w-[360px] h-32">
                  {Array.from({ length: 42 }).map((_, i) => {
                    const x = 14 + i * 8;
                    const h = 14 + Math.abs(Math.sin(i * 0.35) * 44 + Math.cos(i * 0.18) * 26);
                    const colors = ['#d3ff62', '#84cfcb', '#b7a0ff', '#ff8eb4', '#f5c86b'];
                    const fill = colors[i % colors.length];
                    return (
                      <rect
                        key={i}
                        x={x}
                        y={70 - h / 2}
                        width="3.5"
                        height={h}
                        rx="1.75"
                        fill={fill}
                        opacity={0.85}
                      />
                    );
                  })}
                </svg>
                <div className="space-y-1">
                  <div className="text-[10px] tracking-[1.4px] text-[#a0a3ae] font-semibold">ONE OF ONE</div>
                  <div className="text-[36px] font-semibold tracking-[-1.5px] text-[#f6f6f0]">100% you.</div>
                  <div className="text-[13px] text-[#a0a3ae]">Never just one genre.</div>
                </div>
              </div>

              <div className="relative z-10 flex flex-wrap items-end justify-between gap-4 pt-4 border-t border-[#2a2d35]">
                <div>
                  <div className="text-[28px] font-semibold leading-[1.1] tracking-[-1px] text-[#f6f6f0]">
                    A beautiful mix.
                    <br />
                    Just like you.
                  </div>
                  <p className="text-[12px] text-[#a0a3ae] mt-2">
                    Your late-night obsessions. Your comfort albums.
                  </p>
                </div>
                <button
                  onClick={onLoadSample}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[14px] bg-[#252830] hover:bg-[#2f333d] text-[12px] font-medium text-[#d3ff62] transition cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Try Sample Data
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
