import { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { Check, Copy, Download, X } from 'lucide-react';
import type { MusicDNAReport } from '../types/musicdna';

interface ShareModalProps {
  report: MusicDNAReport;
  onClose: () => void;
}

export function ShareModal({ report, onClose }: ShareModalProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleDownload = async () => {
    if (!cardRef.current) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(cardRef.current, { pixelRatio: 2 });
      const link = document.createElement('a');
      link.download = 'groove-music-dna.png';
      link.href = dataUrl;
      link.click();
    } finally {
      setDownloading(false);
    }
  };

  const handleCopySummary = async () => {
    const summary = `My Groove Music DNA (${report.minDate.slice(0, 4)}–${report.maxDate.slice(0, 4)}): ${report.archetype.title} ${report.archetype.highlight} · ${report.totalHours}h · ${report.uniqueArtists.toLocaleString()} artists · #1 ${report.allTimeTopArtists[0]?.name || ''}`;
    await navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-3xl rounded-[22px] bg-[#13151b] border border-[#2a2d35] p-6 sm:p-8 relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-[#a0a3ae] hover:text-[#f6f6f0] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          {/* 9:16 Exportable Card */}
          <div className="md:col-span-6 flex justify-center">
            <div
              ref={cardRef}
              className="w-[300px] rounded-[24px] bg-[#090a0d] border border-[#2a2d35] p-6 space-y-5 text-[#f6f6f0]"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-[2px] h-4">
                    <span className="w-[2px] h-[6px] bg-[#d3ff62] rounded" />
                    <span className="w-[2px] h-[12px] bg-[#d3ff62] rounded" />
                    <span className="w-[2px] h-[16px] bg-[#d3ff62] rounded" />
                    <span className="w-[2px] h-[9px] bg-[#d3ff62] rounded" />
                  </div>
                  <span className="text-[14px] font-bold tracking-tight">groove</span>
                </div>
                <span className="text-[10px] font-mono text-[#a0a3ae]">
                  {report.minDate.slice(0, 4)}–{report.maxDate.slice(0, 4)}
                </span>
              </div>

              <div className="space-y-1">
                <div className="text-[9px] font-semibold tracking-[1.2px] text-[#d3ff62]">
                  SONIC ARCHETYPE
                </div>
                <div className="text-[22px] font-semibold leading-[1.12] tracking-[-0.8px]">
                  {report.archetype.title}
                </div>
                <div className="text-[13px] text-[#d3ff62] font-medium">
                  {report.archetype.highlight}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 py-3 border-y border-[#2a2d35] text-[11px]">
                <div>
                  <span className="text-[#a0a3ae] block">Hours</span>
                  <strong className="text-[16px] text-[#f6f6f0]">{report.totalHours.toLocaleString()}h</strong>
                </div>
                <div>
                  <span className="text-[#a0a3ae] block">Artists</span>
                  <strong className="text-[16px] text-[#f6f6f0]">{report.uniqueArtists.toLocaleString()}</strong>
                </div>
                <div>
                  <span className="text-[#a0a3ae] block">Diversity</span>
                  <strong className="text-[16px] text-[#d3ff62]">{report.dnaAxes.diversity}/100</strong>
                </div>
                <div>
                  <span className="text-[#a0a3ae] block">Peak Year</span>
                  <strong className="text-[16px] text-[#b7a0ff]">{report.turningPointYear || '-'}</strong>
                </div>
              </div>

              <div className="space-y-1.5 text-[11px]">
                <div className="text-[9px] tracking-[1px] text-[#a0a3ae] uppercase">Top 3 All-Time</div>
                {report.allTimeTopArtists.slice(0, 3).map((a, i) => (
                  <div key={a.name} className="flex justify-between">
                    <span className="truncate pr-2">{i + 1}. {a.name}</span>
                    <span className="font-mono text-[#a0a3ae]">{a.hours}h</span>
                  </div>
                ))}
              </div>

              <div className="pt-1 text-center text-[10px] text-[#a0a3ae] font-mono">
                groove / MUSIC DNA
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="md:col-span-6 space-y-5">
            <div className="space-y-2">
              <div className="text-[10px] font-semibold tracking-[1.2px] text-[#d3ff62]">
                ACT 07 / SHARE YOUR MUSIC DNA
              </div>
              <h2 className="text-[28px] font-semibold tracking-[-1px] text-[#f6f6f0]">
                Export your fingerprint.
              </h2>
              <p className="text-[13px] text-[#a0a3ae] leading-relaxed">
                Download a crisp high-resolution PNG card for Stories or copy your summary stats. Your raw listening files never leave your browser.
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={handleDownload}
                disabled={downloading}
                className="w-full h-11 rounded-[14px] bg-[#d3ff62] text-[#090a0d] text-[13px] font-semibold inline-flex items-center justify-center gap-2 hover:brightness-95 transition cursor-pointer disabled:opacity-60"
              >
                <Download className="w-4 h-4" />
                {downloading ? 'Rendering PNG...' : 'Download PNG Card'}
              </button>

              <button
                onClick={handleCopySummary}
                className="w-full h-11 rounded-[14px] bg-[#252830] text-[#f6f6f0] text-[13px] font-medium inline-flex items-center justify-center gap-2 hover:bg-[#30343f] transition cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-[#d3ff62]" /> : <Copy className="w-4 h-4 text-[#a0a3ae]" />}
                {copied ? 'Copied to clipboard!' : 'Copy Summary Text'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
