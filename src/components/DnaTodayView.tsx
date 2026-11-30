import { useState } from 'react';
import type { MusicDNAReport } from '../types/musicdna';

interface DnaTodayViewProps {
  report: MusicDNAReport;
  artworkMap: Record<string, string>;
}

export function DnaTodayView({ report, artworkMap }: DnaTodayViewProps) {
  const [scope, setScope] = useState<'recent' | 'all'>('recent');
  const [hoveredAxis, setHoveredAxis] = useState<number | null>(null);
  const artists = scope === 'recent' ? report.recentTopArtists.slice(0, 6) : report.allTimeTopArtists.slice(0, 6);
  const maxHours = artists[0]?.hours || 1;

  // Radar SVG geometry — calibrated to fill the card cleanly without dead margins
  const cx = 180;
  const cy = 142;
  const radius = 104;
  const axes = report.radarComparison;

  const getPoint = (idx: number, val: number) => {
    const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / axes.length;
    const r = (val / 100) * radius;
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
  };

  const allTimePath = axes.map((a, i) => getPoint(i, a.allTime).join(',')).join(' ');
  const recentPath = axes.map((a, i) => getPoint(i, a.recent).join(',')).join(' ');

  return (
    <div className="max-w-[1440px] mx-auto px-6 lg:px-14 py-12 space-y-10">
      {/* Act Header */}
      <div className="space-y-2">
        <div className="text-[10px] font-semibold tracking-[1.4px] text-[#d3ff62]">
          ACT 01 / YOUR CURRENT FREQUENCY
        </div>
        <h1 className="text-[40px] sm:text-[50px] font-semibold tracking-[-2.4px] text-[#f6f6f0] leading-[1.08]">
          Your taste, unfiltered.
        </h1>
        <p className="text-[15px] text-[#a0a3ae]">
          The lifers, the 3am spirals, the unmistakable sound of you.
        </p>
      </div>

      {/* Hero KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 py-2">
        <div className="group">
          <div className="text-[32px] font-medium text-[#d3ff62] tracking-tight transition-transform duration-300 group-hover:translate-x-1">
            {report.totalHours.toLocaleString()}
          </div>
          <div className="text-[12px] text-[#a0a3ae] mt-1">Hours clocked</div>
        </div>
        <div>
          <div className="text-[32px] font-medium text-[#f6f6f0] tracking-tight">
            {report.equivalentDays}
          </div>
          <div className="text-[12px] text-[#a0a3ae] mt-1">Nonstop days</div>
        </div>
        <div>
          <div className="text-[32px] font-medium text-[#f6f6f0] tracking-tight">
            {report.uniqueArtists.toLocaleString()}
          </div>
          <div className="text-[12px] text-[#a0a3ae] mt-1">Artists in rotation</div>
        </div>
        <div>
          <div className="text-[32px] font-medium text-[#f6f6f0] tracking-tight">
            {report.uniqueTracks.toLocaleString()}
          </div>
          <div className="text-[12px] text-[#a0a3ae] mt-1">Unique tracks</div>
        </div>
        <div>
          <div className="text-[32px] font-medium text-[#f6f6f0] tracking-tight">
            {report.countries.length || 1}
          </div>
          <div className="text-[12px] text-[#a0a3ae] mt-1">Passport stamps</div>
        </div>
        <div>
          <div className="text-[22px] font-medium text-[#f6f6f0] tracking-tight truncate" title={report.allTimeTopTrack?.track}>
            {report.allTimeTopTrack?.track || '-'}
          </div>
          <div className="text-[11px] text-[#a0a3ae] mt-1 truncate">
            Certified #1 · {report.allTimeTopTrack?.artist}
          </div>
        </div>
      </div>

      {/* Main Grid: Archetype + Helix (left) & Radar (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-[22px] bg-[#13151b]/90 backdrop-blur-md border border-[#2a2d35]/60 p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-7 space-y-4">
              <div className="text-[10px] font-semibold tracking-[1.4px] text-[#d3ff62]">
                YOUR SONIC ARCHETYPE
              </div>
              <h2 className="text-[34px] sm:text-[42px] font-semibold leading-[1.06] tracking-[-1.6px] text-[#f6f6f0]">
                {report.archetype.title}
                <br />
                <span className="text-[#d3ff62]">{report.archetype.highlight}.</span>
              </h2>
              <p className="text-[14px] text-[#a0a3ae] leading-relaxed">
                {report.archetype.description}
              </p>
              <div className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[#222a19] text-[#d3ff62] text-[12px] font-medium">
                {report.archetype.badge}
              </div>
              <p className="text-[11px] text-[#a0a3ae]">
                Built from five behavioral signals — way deeper than a top-genre tag.
              </p>
            </div>

            {/* Generative 5-Axis DNA Helix */}
            <div className="md:col-span-5 flex justify-center">
              <svg viewBox="0 0 200 280" className="w-44 h-64">
                <defs>
                  <linearGradient id="dnaA" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#d3ff62" />
                    <stop offset="50%" stopColor="#84cfcb" />
                    <stop offset="100%" stopColor="#b7a0ff" />
                  </linearGradient>
                  <linearGradient id="dnaB" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ff8eb4" />
                    <stop offset="50%" stopColor="#f5c86b" />
                    <stop offset="100%" stopColor="#d3ff62" />
                  </linearGradient>
                </defs>
                {Array.from({ length: 14 }).map((_, i) => {
                  const y = 20 + i * 18;
                  const phase = i * 0.48;
                  const x1 = 100 + Math.sin(phase) * 58;
                  const x2 = 100 - Math.sin(phase) * 58;
                  return (
                    <g key={i} className="transition-transform duration-300 hover:scale-105" style={{ transformOrigin: `100px ${y}px` }}>
                      <line x1={x1} y1={y} x2={x2} y2={y} stroke="#2a2d35" strokeWidth="1.5" strokeDasharray="3 3" />
                      <circle cx={x1} cy={y} r="4.5" fill={i % 2 === 0 ? '#d3ff62' : '#84cfcb'} />
                      <circle cx={x2} cy={y} r="4.5" fill={i % 2 === 0 ? '#b7a0ff' : '#ff8eb4'} />
                    </g>
                  );
                })}
                <path
                  d="M 100 20 C 165 60, 35 120, 100 160 C 165 200, 35 240, 100 260"
                  fill="none"
                  stroke="url(#dnaA)"
                  strokeWidth="2.5"
                  opacity="0.7"
                />
                <path
                  d="M 100 20 C 35 60, 165 120, 100 160 C 35 200, 165 240, 100 260"
                  fill="none"
                  stroke="url(#dnaB)"
                  strokeWidth="2.5"
                  opacity="0.7"
                />
              </svg>
            </div>
          </div>

          {/* 5 DNA Axis Readouts */}
          <div className="grid grid-cols-5 gap-3 pt-5 mt-5 border-t border-[#2a2d35] text-center">
            {[
              { label: 'Diversity', val: `${report.dnaAxes.diversity}/100`, color: 'text-[#d3ff62]' },
              { label: 'Loyalty', val: `${report.dnaAxes.loyalty}/100`, color: 'text-[#84cfcb]' },
              { label: 'Completion', val: `${report.dnaAxes.completion}%`, color: 'text-[#b7a0ff]' },
              { label: 'Album Mode', val: `${report.dnaAxes.albumMode}%`, color: 'text-[#f5c86b]' },
              { label: 'Discovery', val: `${report.dnaAxes.discovery}/100`, color: 'text-[#ff8eb4]' },
            ].map((ax) => (
              <div key={ax.label} className="hover:scale-105 transition-transform">
                <div className="text-[11px] text-[#a0a3ae]">{ax.label}</div>
                <div className={`text-[15px] font-semibold mt-0.5 ${ax.color}`}>{ax.val}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Now vs All-Time Radar (tight, full-bleed SVG) */}
        <div className="lg:col-span-5 rounded-[22px] bg-[#13151b]/90 backdrop-blur-md border border-[#2a2d35]/60 p-6 sm:p-7 flex flex-col justify-between">
          <div className="space-y-1">
            <h3 className="text-[18px] font-semibold text-[#f6f6f0]">Last 12 Months vs. All-Time</h3>
            <p className="text-[12px] text-[#a0a3ae]">Where your current era breaks away from your baseline</p>
          </div>

          <div className="flex-1 flex items-center justify-center my-1">
            <svg viewBox="0 0 360 285" className="w-full max-w-[360px] h-[270px]">
              {[25, 50, 75, 100].map((lvl) => (
                <polygon
                  key={lvl}
                  points={axes.map((_, i) => getPoint(i, lvl).join(',')).join(' ')}
                  fill="none"
                  stroke="#2a2d35"
                  strokeWidth="1"
                />
              ))}
              {axes.map((a, i) => {
                const [px, py] = getPoint(i, 100);
                const [lx, ly] = getPoint(i, 124);
                return (
                  <g key={a.axis}>
                    <line x1={cx} y1={cy} x2={px} y2={py} stroke="#2a2d35" strokeWidth="1" />
                    <text
                      x={lx}
                      y={ly}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill={hoveredAxis === i ? '#d3ff62' : '#a0a3ae'}
                      fontSize="11"
                      fontWeight={hoveredAxis === i ? '600' : '500'}
                    >
                      {a.axis}
                    </text>
                  </g>
                );
              })}
              <polygon
                points={allTimePath}
                fill="#b7a0ff"
                fillOpacity="0.18"
                stroke="#b7a0ff"
                strokeWidth="2"
                className="transition-all duration-300"
              />
              <polygon
                points={recentPath}
                fill="#d3ff62"
                fillOpacity="0.22"
                stroke="#d3ff62"
                strokeWidth="2.2"
                className="transition-all duration-300"
              />
              {/* Interactive data vertices */}
              {axes.map((a, i) => {
                const [rx, ry] = getPoint(i, a.recent);
                const [ax, ay] = getPoint(i, a.allTime);
                return (
                  <g
                    key={a.axis}
                    onMouseEnter={() => setHoveredAxis(i)}
                    onMouseLeave={() => setHoveredAxis(null)}
                    className="cursor-pointer"
                  >
                    <circle cx={ax} cy={ay} r={hoveredAxis === i ? 5 : 3.5} fill="#b7a0ff" className="transition-all" />
                    <circle cx={rx} cy={ry} r={hoveredAxis === i ? 5.5 : 4} fill="#d3ff62" className="transition-all" />
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="flex items-center justify-between text-[12px] pt-2 border-t border-[#2a2d35]/70">
            <div className="flex items-center gap-5">
              <span className="inline-flex items-center gap-2 text-[#f6f6f0]">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#d3ff62]" /> Last 12 Months
              </span>
              <span className="inline-flex items-center gap-2 text-[#a0a3ae]">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#b7a0ff]" /> All-Time
              </span>
            </div>
            {hoveredAxis !== null && (
              <span className="font-mono text-[11px] text-[#d3ff62]">
                {axes[hoveredAxis].axis}: {axes[hoveredAxis].recent} vs {axes[hoveredAxis].allTime}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Top Artists: Now vs All-Time */}
      <div className="rounded-[22px] bg-[#13151b]/90 backdrop-blur-md border border-[#2a2d35]/60 p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-[20px] font-semibold text-[#f6f6f0]">Heavy Rotation</h3>
            <p className="text-[12px] text-[#a0a3ae]">Flip between who owns your speakers right now vs. your all-time Mount Rushmore</p>
          </div>
          <div className="flex items-center gap-1 bg-[#252830] p-1 rounded-[18px]">
            <button
              onClick={() => setScope('recent')}
              className={`px-4 py-1.5 rounded-[14px] text-[12px] font-medium transition cursor-pointer ${
                scope === 'recent' ? 'bg-[#d3ff62] text-[#090a0d]' : 'text-[#a0a3ae] hover:text-[#f6f6f0]'
              }`}
            >
              Right Now (12m)
            </button>
            <button
              onClick={() => setScope('all')}
              className={`px-4 py-1.5 rounded-[14px] text-[12px] font-medium transition cursor-pointer ${
                scope === 'all' ? 'bg-[#d3ff62] text-[#090a0d]' : 'text-[#a0a3ae] hover:text-[#f6f6f0]'
              }`}
            >
              All-Time
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {artists.map((a, i) => {
            const colors = ['#d3ff62', '#b7a0ff', '#ff8eb4', '#84cfcb', '#f5c86b', '#d3ff62'];
            const pct = Math.max(8, Math.round((a.hours / maxHours) * 100));
            const imgUrl = artworkMap[`artist:${a.name}`];
            return (
              <div key={a.name} className="flex items-center gap-3.5 group">
                {imgUrl ? (
                  <img
                    src={imgUrl}
                    alt={a.name}
                    className="w-10 h-10 rounded-xl object-cover border border-[#2a2d35] shrink-0 group-hover:scale-105 transition-transform"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-[#252830] border border-[#2a2d35] flex items-center justify-center text-[11px] font-mono text-[#a0a3ae] shrink-0">
                    {a.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex justify-between text-[13px]">
                    <span className="font-medium text-[#f6f6f0] group-hover:text-[#d3ff62] transition-colors truncate pr-2">
                      <span className="text-[#a0a3ae] mr-2 font-mono">{String(i + 1).padStart(2, '0')}</span>
                      {a.name}
                    </span>
                    <span className="font-mono text-[#a0a3ae] shrink-0">{a.hours}h · {a.validPlays} plays</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-[#252830] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500 group-hover:brightness-110"
                      style={{ width: `${pct}%`, backgroundColor: colors[i % colors.length] }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
