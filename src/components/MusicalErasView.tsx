import { useState } from 'react';
import type { MusicDNAReport } from '../types/musicdna';

interface MusicalErasViewProps {
  report: MusicDNAReport;
  artworkMap: Record<string, string>;
}

export function MusicalErasView({ report, artworkMap }: MusicalErasViewProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const era = report.eras[selectedIdx] || report.eras[0];
  const maxYearHours = Math.max(1, ...report.yearlyDiversity.map((y) => y.hours));

  return (
    <div className="max-w-[1440px] mx-auto px-6 lg:px-14 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="text-[10px] font-semibold tracking-[1.4px] text-[#d3ff62]">
            ACT 02 / SONIC ERAS
          </div>
          <h1 className="text-[40px] sm:text-[48px] font-semibold tracking-[-2.4px] text-[#f6f6f0] leading-[1.1]">
            Chapters of your sound.
          </h1>
          <p className="text-[15px] text-[#a0a3ae]">
            Every phase you lived through — auto-mapped by vibe shifts &amp; turning points.
          </p>
        </div>

        {report.turningPointYear && (
          <div className="px-4 py-2 rounded-[18px] bg-[#22271b] border border-[#d3ff62]/30 text-[12px] text-[#d3ff62] font-medium">
            ⚡ Plot Twist: {report.turningPointYear} (Peak Crate-Digging)
          </div>
        )}
      </div>

      {/* Era Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {report.eras.map((e, idx) => {
          const active = idx === selectedIdx;
          return (
            <button
              key={e.id}
              onClick={() => setSelectedIdx(idx)}
              className={`text-left rounded-[22px] p-5 border transition cursor-pointer ${
                active
                  ? 'bg-[#22271b] border-[#d3ff62]'
                  : 'bg-[#13151b] border-[#2a2d35] hover:border-[#3d424d]'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span style={{ color: e.accentColor }}>{e.subtitle}</span>
                <span className="text-[#a0a3ae]">{e.hours}h</span>
              </div>
              <div className="text-[17px] font-semibold text-[#f6f6f0] mt-2 leading-snug">
                {e.title}
              </div>
              <div className="text-[12px] text-[#a0a3ae] mt-1">
                {e.uniqueArtists.toLocaleString()} artists · {e.survivalRatePct}% survival today
              </div>
            </button>
          );
        })}
      </div>

      {/* Year-by-Year Timeline Bars */}
      <div className="rounded-[22px] bg-[#13151b] p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
          <span className="font-semibold text-[#f6f6f0] text-[16px]">Year-by-Year Listening Volume</span>
          <span className="text-[#a0a3ae]">Click any year bar to jump to its Era</span>
        </div>

        <div className="grid grid-cols-5 sm:grid-cols-10 gap-3 items-end h-52 pt-6 pb-2 border-b border-[#2a2d35]">
          {report.yearlyDiversity.map((yr) => {
            const ownerIdx = report.eras.findIndex((e) => e.years.includes(yr.year));
            const active = ownerIdx === selectedIdx;
            const color = report.eras[ownerIdx]?.accentColor || '#d3ff62';
            const pct = Math.max(10, Math.round((yr.hours / maxYearHours) * 100));
            return (
              <button
                key={yr.year}
                onClick={() => ownerIdx >= 0 && setSelectedIdx(ownerIdx)}
                className="flex flex-col items-center gap-2 h-full justify-end group cursor-pointer"
              >
                <span className="text-[11px] font-mono text-[#a0a3ae] opacity-0 group-hover:opacity-100 transition">
                  {Math.round(yr.hours)}h
                </span>
                <div
                  className="w-full rounded-t-[8px] transition-all duration-300"
                  style={{
                    height: `${pct}%`,
                    backgroundColor: active ? color : '#252830',
                  }}
                />
                <span
                  className={`text-[12px] font-mono ${
                    active ? 'text-[#f6f6f0] font-semibold' : 'text-[#a0a3ae]'
                  }`}
                >
                  {yr.year}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Era Deep Dive */}
      {era && (
        <div className="rounded-[22px] bg-[#13151b] p-7 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-4">
            <div className="text-[10px] font-semibold tracking-[1.2px]" style={{ color: era.accentColor }}>
              ERA DEEP-DIVE · {era.subtitle}
            </div>
            <h2 className="text-[30px] font-semibold tracking-[-1px] text-[#f6f6f0]">
              {era.title}
            </h2>
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="rounded-2xl bg-[#090a0d] border border-[#2a2d35] p-4">
                <div className="text-[11px] text-[#a0a3ae]">Signature Track</div>
                <div className="text-[14px] font-semibold text-[#f6f6f0] mt-1 truncate">
                  {era.signatureTrack.track}
                </div>
                <div className="text-[11px] text-[#a0a3ae] truncate">
                  {era.signatureTrack.artist} · {era.signatureTrack.plays} plays
                </div>
              </div>
              <div className="rounded-2xl bg-[#090a0d] border border-[#2a2d35] p-4">
                <div className="text-[11px] text-[#a0a3ae]">Primary Device &amp; Legacy</div>
                <div className="text-[14px] font-semibold text-[#f6f6f0] mt-1 truncate">
                  {era.primaryPlatform}
                </div>
                <div className="text-[11px] text-[#d3ff62]">
                  {era.survivalRatePct}% of top artists still played today
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            <div className="text-[13px] font-semibold text-[#f6f6f0]">Top Artists of this Era</div>
            <div className="space-y-3">
              {era.topArtists.map((a, i) => {
                const maxH = era.topArtists[0]?.hours || 1;
                const pct = Math.max(8, Math.round((a.hours / maxH) * 100));
                const imgUrl = artworkMap[`artist:${a.name}`];
                return (
                  <div key={a.name} className="flex items-center gap-3 group">
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={a.name}
                        className="w-9 h-9 rounded-xl object-cover border border-[#2a2d35] shrink-0 group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-xl bg-[#252830] border border-[#2a2d35] flex items-center justify-center text-[10px] font-mono text-[#a0a3ae] shrink-0">
                        0{i + 1}
                      </div>
                    )}
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex justify-between text-[13px]">
                        <span className="text-[#f6f6f0] truncate pr-2">
                          <span className="text-[#a0a3ae] font-mono mr-2">0{i + 1}</span>
                          {a.name}
                        </span>
                        <span className="font-mono text-[#a0a3ae] shrink-0">{a.hours}h</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[#252830] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${pct}%`, backgroundColor: era.accentColor }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
