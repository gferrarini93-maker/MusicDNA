import { useState } from 'react';
import { FAMILY_COLORS } from '../engine/genreTaxonomy';
import type { GenreResult, MusicDNAReport } from '../types/musicdna';

interface DiversityGenresViewProps {
  report: MusicDNAReport;
  genreMap: Record<string, GenreResult>;
  genreProgress: { resolved: number; total: number };
  artworkMap: Record<string, string>;
}

export function DiversityGenresView({
  report,
  genreMap,
  genreProgress,
  artworkMap,
}: DiversityGenresViewProps) {
  const [tier, setTier] = useState<'core' | 'family'>('core');

  // Aggregate hours by Core Genre or Sonic Family
  const genreTotals = new Map<string, { hours: number; family: string; subgenres: Set<string> }>();
  let totalArtistHours = 0;

  for (const a of report.allTimeTopArtists) {
    const g = genreMap[a.name];
    const key = tier === 'core' ? g?.coreGenre || 'Unclassified' : g?.family || 'Unclassified';
    const family = g?.family || 'Rock & Metal';
    const cur = genreTotals.get(key) || { hours: 0, family, subgenres: new Set() };
    cur.hours += a.hours;
    g?.subgenres.forEach((s) => cur.subgenres.add(s));
    genreTotals.set(key, cur);
    totalArtistHours += a.hours;
  }

  const genreRows = Array.from(genreTotals.entries())
    .map(([name, d]) => ({
      name,
      hours: Number(d.hours.toFixed(1)),
      pct: totalArtistHours > 0 ? Math.round((d.hours / totalArtistHours) * 100) : 0,
      color: FAMILY_COLORS[d.family] || '#d3ff62',
      subgenres: Array.from(d.subgenres).slice(0, 3),
    }))
    .sort((a, b) => b.hours - a.hours)
    .slice(0, 10);

  return (
    <div className="max-w-[1440px] mx-auto px-6 lg:px-14 py-10 space-y-8">
      <div className="space-y-2">
        <div className="text-[10px] font-semibold tracking-[1.4px] text-[#d3ff62]">
          ACT 03 / RANGE &amp; ROOTS
        </div>
        <h1 className="text-[40px] sm:text-[48px] font-semibold tracking-[-2.4px] text-[#f6f6f0] leading-[1.1]">
          How deep the rabbit hole goes.
        </h1>
        <p className="text-[15px] text-[#a0a3ae]">
          From day-one anchors to fleeting 3am obsessions, mapped across 30+ core genres.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Genre Constellation */}
        <div className="lg:col-span-6 rounded-[22px] bg-[#13151b] p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-[20px] font-semibold text-[#f6f6f0]">Genre Constellation</h3>
              <p className="text-[12px] text-[#a0a3ae]">
                {genreProgress.resolved}/{genreProgress.total} top artists classified
              </p>
            </div>
            <div className="flex items-center gap-1 bg-[#252830] p-1 rounded-[18px]">
              <button
                onClick={() => setTier('core')}
                className={`px-3.5 py-1.5 rounded-[14px] text-[12px] font-medium transition cursor-pointer ${
                  tier === 'core' ? 'bg-[#d3ff62] text-[#090a0d]' : 'text-[#a0a3ae]'
                }`}
              >
                Core Genres
              </button>
              <button
                onClick={() => setTier('family')}
                className={`px-3.5 py-1.5 rounded-[14px] text-[12px] font-medium transition cursor-pointer ${
                  tier === 'family' ? 'bg-[#d3ff62] text-[#090a0d]' : 'text-[#a0a3ae]'
                }`}
              >
                Families
              </button>
            </div>
          </div>

          <div className="space-y-3.5">
            {genreRows.map((g) => (
              <div key={g.name} className="space-y-1">
                <div className="flex justify-between text-[13px]">
                  <span className="font-medium text-[#f6f6f0]">
                    {g.name}
                    {g.subgenres.length > 0 && (
                      <span className="text-[11px] text-[#a0a3ae] ml-2 hidden sm:inline">
                        ({g.subgenres.join(', ')})
                      </span>
                    )}
                  </span>
                  <span className="font-mono text-[#a0a3ae]">{g.pct}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#252830] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(4, g.pct * 2.2)}%`, backgroundColor: g.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Diversity Thermometer */}
        <div className="lg:col-span-6 rounded-[22px] bg-[#13151b] p-7 space-y-5">
          <div>
            <h3 className="text-[20px] font-semibold text-[#f6f6f0]">Diversity Thermometer (Entropy 0–100)</h3>
            <p className="text-[12px] text-[#a0a3ae]">
              Measures how evenly spread vs. concentrated your listening is each year
            </p>
          </div>

          <div className="space-y-3">
            {report.yearlyDiversity.map((yd) => (
              <div key={yd.year} className="flex items-center gap-3 text-[12px]">
                <span className="w-10 font-mono text-[#a0a3ae]">{yd.year}</span>
                <div className="flex-1 h-2.5 rounded-full bg-[#252830] overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${yd.entropyScore}%`,
                      backgroundColor: yd.year === report.turningPointYear ? '#d3ff62' : '#84cfcb',
                    }}
                  />
                </div>
                <span className="w-14 text-right font-mono text-[#f6f6f0]">{yd.entropyScore}/100</span>
                <span className="w-24 text-right font-mono text-[#a0a3ae] hidden sm:inline">
                  {yd.uniqueArtists} artists
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Roots vs Comets Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-[22px] bg-[#13151b] p-6 space-y-4 border border-[#d3ff62]/20">
          <div className="text-[11px] font-semibold tracking-[1px] text-[#d3ff62]">⚓ ANCHOR ARTISTS</div>
          <p className="text-[12px] text-[#a0a3ae]">Present across 4+ years of your musical life</p>
          <div className="space-y-2.5">
            {report.rootsMatrix.anchors.slice(0, 6).map((a) => {
              const imgUrl = artworkMap[`artist:${a.name}`];
              return (
                <div key={a.name} className="flex items-center justify-between gap-2.5 text-[13px]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {imgUrl ? (
                      <img src={imgUrl} alt={a.name} className="w-7 h-7 rounded-lg object-cover border border-[#2a2d35] shrink-0" />
                    ) : (
                      <div className="w-7 h-7 rounded-lg bg-[#252830] flex items-center justify-center text-[10px] font-mono text-[#a0a3ae] shrink-0">
                        {a.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <span className="text-[#f6f6f0] truncate">{a.name}</span>
                  </div>
                  <span className="font-mono text-[#a0a3ae] shrink-0">{a.hours}h · {a.yearsActive.length}y</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-[22px] bg-[#13151b] p-6 space-y-4 border border-[#ff8eb4]/20">
          <div className="text-[11px] font-semibold tracking-[1px] text-[#ff8eb4]">☄️ PASSING COMETS</div>
          <p className="text-[12px] text-[#a0a3ae]">Intense phases that burned bright and faded</p>
          <div className="space-y-2.5">
            {report.rootsMatrix.comets.length > 0 ? (
              report.rootsMatrix.comets.slice(0, 6).map((a) => {
                const imgUrl = artworkMap[`artist:${a.name}`];
                return (
                  <div key={a.name} className="flex items-center justify-between gap-2.5 text-[13px]">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {imgUrl ? (
                        <img src={imgUrl} alt={a.name} className="w-7 h-7 rounded-lg object-cover border border-[#2a2d35] shrink-0" />
                      ) : (
                        <div className="w-7 h-7 rounded-lg bg-[#252830] flex items-center justify-center text-[10px] font-mono text-[#a0a3ae] shrink-0">
                          {a.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <span className="text-[#f6f6f0] truncate">{a.name}</span>
                    </div>
                    <span className="font-mono text-[#a0a3ae] shrink-0">{a.hours}h ({a.yearsActive.join(',')})</span>
                  </div>
                );
              })
            ) : (
              <div className="text-[12px] text-[#a0a3ae]">No fading comets detected yet — you stay loyal!</div>
            )}
          </div>
        </div>

        <div className="rounded-[22px] bg-[#13151b] p-6 space-y-4 border border-[#84cfcb]/20">
          <div className="text-[11px] font-semibold tracking-[1px] text-[#84cfcb]">✨ RISING STARS</div>
          <p className="text-[12px] text-[#a0a3ae]">New voices discovered in the last 12 months</p>
          <div className="space-y-2.5">
            {report.rootsMatrix.rising.slice(0, 6).map((a) => {
              const imgUrl = artworkMap[`artist:${a.name}`];
              return (
                <div key={a.name} className="flex items-center justify-between gap-2.5 text-[13px]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {imgUrl ? (
                      <img src={imgUrl} alt={a.name} className="w-7 h-7 rounded-lg object-cover border border-[#2a2d35] shrink-0" />
                    ) : (
                      <div className="w-7 h-7 rounded-lg bg-[#252830] flex items-center justify-center text-[10px] font-mono text-[#a0a3ae] shrink-0">
                        {a.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <span className="text-[#f6f6f0] truncate">{a.name}</span>
                  </div>
                  <span className="font-mono text-[#a0a3ae] shrink-0">{a.hours}h</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
