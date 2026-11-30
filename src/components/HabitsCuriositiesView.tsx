import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import type { MusicDNAReport } from '../types/musicdna';

interface HabitsCuriositiesViewProps {
  report: MusicDNAReport;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function HabitsCuriositiesView({ report }: HabitsCuriositiesViewProps) {
  const [revealIncognito, setRevealIncognito] = useState(false);

  const maxCell = Math.max(
    0.1,
    ...report.circadianGrid.flatMap((row) => row)
  );

  return (
    <div className="max-w-[1440px] mx-auto px-6 lg:px-14 py-10 space-y-8">
      <div className="space-y-2">
        <div className="text-[10px] font-semibold tracking-[1.4px] text-[#d3ff62]">
          ACT 04 / HABITS &amp; LORE
        </div>
        <h1 className="text-[40px] sm:text-[48px] font-semibold tracking-[-2.4px] text-[#f6f6f0] leading-[1.1]">
          The lore behind the plays.
        </h1>
        <p className="text-[15px] text-[#a0a3ae]">
          Your 24h listening clock, zero-skip loyalty, hardware eras, and passport stamps.
        </p>
      </div>

      {/* Circadian Heatmap + Listening Intent */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-[22px] bg-[#13151b] p-7 space-y-5">
          <div>
            <h3 className="text-[20px] font-semibold text-[#f6f6f0]">24h Circadian Clock</h3>
            <p className="text-[12px] text-[#a0a3ae]">Listening intensity by day of week and local hour</p>
          </div>

          <div className="space-y-1.5 overflow-x-auto">
            {report.circadianGrid.map((row, dIdx) => (
              <div key={DAYS[dIdx]} className="flex items-center gap-1.5">
                <span className="w-8 text-[11px] font-mono text-[#a0a3ae] shrink-0">{DAYS[dIdx]}</span>
                <div className="grid grid-cols-24 gap-1 flex-1 min-w-[460px]">
                  {row.map((val, hIdx) => {
                    const intensity = val / maxCell;
                    return (
                      <div
                        key={hIdx}
                        title={`${DAYS[dIdx]} ${String(hIdx).padStart(2, '0')}:00 — ${val.toFixed(1)}h`}
                        className="h-5 rounded-[4px] transition"
                        style={{
                          backgroundColor:
                            intensity > 0.05
                              ? `rgba(211, 255, 98, ${0.12 + intensity * 0.88})`
                              : '#1b1e26',
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
            <div className="flex justify-between pl-9 text-[10px] font-mono text-[#a0a3ae] pt-1">
              <span>00:00</span>
              <span>06:00</span>
              <span>12:00</span>
              <span>18:00</span>
              <span>23:00</span>
            </div>
          </div>
        </div>

        {/* Listening Intent & Skip DNA */}
        <div className="lg:col-span-5 rounded-[22px] bg-[#13151b] p-7 space-y-5">
          <div>
            <h3 className="text-[20px] font-semibold text-[#f6f6f0]">Listening Intent &amp; Skip DNA</h3>
            <p className="text-[12px] text-[#a0a3ae]">How deliberate vs. spontaneous your sessions are</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[#090a0d] border border-[#2a2d35] p-4">
              <div className="text-[11px] text-[#a0a3ae]">Sequential / Album</div>
              <div className="text-[24px] font-semibold text-[#d3ff62]">
                {report.listeningIntent.sequentialPct}%
              </div>
              <div className="text-[11px] text-[#a0a3ae]">vs {report.listeningIntent.shufflePct}% shuffle</div>
            </div>
            <div className="rounded-2xl bg-[#090a0d] border border-[#2a2d35] p-4">
              <div className="text-[11px] text-[#a0a3ae]">Track Completion</div>
              <div className="text-[24px] font-semibold text-[#84cfcb]">
                {report.listeningIntent.completionPct}%
              </div>
              <div className="text-[11px] text-[#a0a3ae]">{report.listeningIntent.skipRatePct}% skip rate</div>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <div className="text-[12px] font-semibold text-[#f6f6f0]">Un-skippable Artists (Lowest Skip Rate)</div>
            {report.listeningIntent.unskippableArtists.map((a) => (
              <div key={a.name} className="flex justify-between text-[12px]">
                <span className="text-[#f6f6f0]">{a.name}</span>
                <span className="font-mono text-[#d3ff62]">{a.skipRate}% skip</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4 Curiosity Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="rounded-[22px] bg-[#13151b] p-6 space-y-2 border border-[#2a2d35]">
          <div className="text-[10px] font-semibold tracking-[1.2px] text-[#ff8eb4]">THE COMET TRACK</div>
          <div className="text-[18px] font-semibold text-[#f6f6f0] truncate">
            {report.curiosities.cometTrack?.track || 'No single-month spike'}
          </div>
          <div className="text-[12px] text-[#a0a3ae]">
            {report.curiosities.cometTrack
              ? `${report.curiosities.cometTrack.artist} · ${report.curiosities.cometTrack.peakPlays} plays in ${report.curiosities.cometTrack.peakMonth}`
              : 'Your favorites stay consistent over time'}
          </div>
        </div>

        <div className="rounded-[22px] bg-[#13151b] p-6 space-y-2 border border-[#2a2d35]">
          <div className="text-[10px] font-semibold tracking-[1.2px] text-[#f5c86b]">THE LONGEST DAY</div>
          <div className="text-[18px] font-semibold text-[#f6f6f0]">
            {report.curiosities.longestDay ? `${report.curiosities.longestDay.hours} hours` : '-'}
          </div>
          <div className="text-[12px] text-[#a0a3ae]">
            {report.curiosities.longestDay
              ? `${report.curiosities.longestDay.date} · ${report.curiosities.longestDay.plays} plays`
              : '-'}
          </div>
        </div>

        <div className="rounded-[22px] bg-[#13151b] p-6 space-y-2 border border-[#2a2d35]">
          <div className="text-[10px] font-semibold tracking-[1.2px] text-[#84cfcb]">SONIC PASSPORT</div>
          <div className="text-[18px] font-semibold text-[#f6f6f0]">
            {report.countries.length || 1} Countries
          </div>
          <div className="text-[12px] text-[#a0a3ae] truncate">
            {report.countries.slice(0, 5).map((c) => `${c.code} (${c.pct}%)`).join(' · ') || 'Local'}
          </div>
        </div>

        <div className="rounded-[22px] bg-[#13151b] p-6 space-y-2 border border-[#2a2d35]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold tracking-[1.2px] text-[#b7a0ff]">INCOGNITO VAULT</span>
            <button
              onClick={() => setRevealIncognito(!revealIncognito)}
              className="text-[#a0a3ae] hover:text-[#f6f6f0] cursor-pointer"
              title="Toggle Incognito stats"
            >
              {revealIncognito ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <div className="text-[18px] font-semibold text-[#f6f6f0]">
            {revealIncognito ? `${report.curiosities.incognitoPlays.toLocaleString()} plays` : '•••••••'}
          </div>
          <div className="text-[12px] text-[#a0a3ae]">
            {report.curiosities.offlinePlays.toLocaleString()} offline plays recorded
          </div>
        </div>
      </div>

      {/* Hardware Timeline */}
      {report.platforms.length > 0 && (
        <div className="rounded-[22px] bg-[#13151b] p-7 space-y-4">
          <div className="text-[16px] font-semibold text-[#f6f6f0]">Hardware &amp; Platform Evolution</div>
          <div className="flex flex-wrap gap-3">
            {report.platforms.slice(0, 8).map((pf) => (
              <div
                key={pf.label}
                className="px-4 py-2.5 rounded-2xl bg-[#090a0d] border border-[#2a2d35] text-[12px]"
              >
                <span className="font-medium text-[#f6f6f0]">{pf.label}</span>
                <span className="text-[#a0a3ae] ml-2 font-mono">
                  {pf.firstYear === pf.lastYear ? pf.firstYear : `${pf.firstYear}–${pf.lastYear}`} · {pf.plays.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
