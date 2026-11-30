import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { MusicDNAReport, NormalizedPlay } from '../types/musicdna';

interface ExplorerViewProps {
  plays: NormalizedPlay[];
  report: MusicDNAReport;
}

export function ExplorerView({ plays, report }: ExplorerViewProps) {
  const [query, setQuery] = useState('');
  const years = report.yearRecaps.map((r) => r.year);
  const [yearA, setYearA] = useState<number>(years[0] ?? 2018);
  const [yearB, setYearB] = useState<number>(years[years.length - 1] ?? 2026);

  const searchResult = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return null;

    const matched = plays.filter(
      (p) =>
        p.mediaType === 'music' &&
        (p.artist.toLowerCase().includes(q) || p.track.toLowerCase().includes(q))
    );
    if (matched.length === 0) return { count: 0, hours: 0, firstDate: '', byYear: [] as { year: number; hours: number }[], topMatches: [] as string[] };

    const byYearMap = new Map<number, number>();
    const nameCounts = new Map<string, number>();
    let ms = 0;
    for (const p of matched) {
      ms += p.msPlayed;
      byYearMap.set(p.year, (byYearMap.get(p.year) || 0) + p.msPlayed / 3600000);
      const label = `${p.artist} — ${p.track}`;
      nameCounts.set(label, (nameCounts.get(label) || 0) + 1);
    }

    const byYear = years.map((y) => ({ year: y, hours: Number((byYearMap.get(y) || 0).toFixed(1)) }));
    const topMatches = Array.from(nameCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([lbl, cnt]) => `${lbl} (${cnt} plays)`);

    return {
      count: matched.length,
      hours: Number((ms / 3600000).toFixed(1)),
      firstDate: matched[0].dateStr,
      byYear,
      topMatches,
    };
  }, [query, plays, years]);

  const recapA = report.yearRecaps.find((r) => r.year === yearA);
  const recapB = report.yearRecaps.find((r) => r.year === yearB);

  return (
    <div className="max-w-[1440px] mx-auto px-6 lg:px-14 py-10 space-y-8">
      <div className="space-y-2">
        <div className="text-[10px] font-semibold tracking-[1.2px] text-[#d3ff62]">
          ACT 06 / FREE EXPLORER &amp; COMPARISON
        </div>
        <h1 className="text-[40px] sm:text-[48px] font-semibold tracking-[-2.4px] text-[#f6f6f0] leading-[1.1]">
          Search your entire archive.
        </h1>
        <p className="text-[15px] text-[#a0a3ae]">
          Look up any artist or track to see when you first discovered them, or compare two years side-by-side.
        </p>
      </div>

      {/* Artist / Track Time-Machine Search */}
      <div className="rounded-[22px] bg-[#13151b] p-7 space-y-5">
        <div className="relative max-w-xl">
          <Search className="w-4 h-4 text-[#a0a3ae] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any artist or track (e.g., Led Zeppelin, Parcels, Jamming)..."
            className="w-full h-12 pl-11 pr-4 rounded-2xl bg-[#090a0d] border border-[#2a2d35] text-[14px] text-[#f6f6f0] placeholder:text-[#a0a3ae] focus:outline-none focus:border-[#d3ff62]"
          />
        </div>

        {searchResult && searchResult.count > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
            <div className="lg:col-span-5 space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-[#090a0d] border border-[#2a2d35] p-3.5">
                  <div className="text-[11px] text-[#a0a3ae]">Total Hours</div>
                  <div className="text-[20px] font-semibold text-[#d3ff62]">{searchResult.hours}h</div>
                </div>
                <div className="rounded-xl bg-[#090a0d] border border-[#2a2d35] p-3.5">
                  <div className="text-[11px] text-[#a0a3ae]">Plays</div>
                  <div className="text-[20px] font-semibold text-[#f6f6f0]">{searchResult.count}</div>
                </div>
                <div className="rounded-xl bg-[#090a0d] border border-[#2a2d35] p-3.5">
                  <div className="text-[11px] text-[#a0a3ae]">First Heard</div>
                  <div className="text-[13px] font-mono font-semibold text-[#84cfcb] mt-1">
                    {searchResult.firstDate}
                  </div>
                </div>
              </div>
              <div className="text-[12px] text-[#a0a3ae] space-y-1">
                <div className="text-[#f6f6f0] font-medium">Top Matches:</div>
                {searchResult.topMatches.map((m) => (
                  <div key={m} className="truncate">• {m}</div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 flex items-end gap-2 h-36 pt-4 border-b border-[#2a2d35]">
              {searchResult.byYear.map((b) => {
                const maxH = Math.max(0.5, ...searchResult.byYear.map((x) => x.hours));
                const pct = b.hours > 0 ? Math.max(8, Math.round((b.hours / maxH) * 100)) : 2;
                return (
                  <div key={b.year} className="flex-1 flex flex-col items-center justify-end h-full gap-1">
                    <span className="text-[10px] font-mono text-[#a0a3ae]">{b.hours > 0 ? `${b.hours}h` : ''}</span>
                    <div
                      className="w-full rounded-t-md"
                      style={{ height: `${pct}%`, backgroundColor: b.hours > 0 ? '#d3ff62' : '#252830' }}
                    />
                    <span className="text-[10px] font-mono text-[#a0a3ae]">{b.year}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {searchResult && searchResult.count === 0 && (
          <div className="text-[13px] text-[#a0a3ae]">No matches found for "{query}".</div>
        )}
      </div>

      {/* Self-Comparison: Year A vs Year B */}
      {recapA && recapB && (
        <div className="rounded-[22px] bg-[#13151b] p-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-[20px] font-semibold text-[#f6f6f0]">You vs. Yourself</h3>
              <p className="text-[12px] text-[#a0a3ae]">Compare any two years of your musical evolution</p>
            </div>
            <div className="flex items-center gap-3 text-[13px]">
              <select
                value={yearA}
                onChange={(e) => setYearA(Number(e.target.value))}
                className="h-9 px-3 rounded-xl bg-[#252830] text-[#f6f6f0] border border-[#2a2d35]"
              >
                {years.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
              <span className="text-[#a0a3ae]">vs</span>
              <select
                value={yearB}
                onChange={(e) => setYearB(Number(e.target.value))}
                className="h-9 px-3 rounded-xl bg-[#252830] text-[#f6f6f0] border border-[#2a2d35]"
              >
                {years.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { recap: recapA, accent: '#b7a0ff' },
              { recap: recapB, accent: '#d3ff62' },
            ].map(({ recap, accent }) => (
              <div key={recap.year} className="rounded-2xl bg-[#090a0d] border border-[#2a2d35] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[22px] font-semibold" style={{ color: accent }}>{recap.year}</span>
                  <span className="text-[11px] px-2.5 py-1 rounded-full bg-[#13151b] text-[#a0a3ae]">
                    {recap.clubName}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-3 text-[12px]">
                  <div><span className="text-[#a0a3ae] block">Hours</span><strong className="text-[15px]">{recap.hours}h</strong></div>
                  <div><span className="text-[#a0a3ae] block">Artists</span><strong className="text-[15px]">{recap.uniqueArtists}</strong></div>
                  <div><span className="text-[#a0a3ae] block">Diversity</span><strong className="text-[15px]">{recap.entropyScore}/100</strong></div>
                </div>
                <div className="space-y-1 text-[12px] pt-2 border-t border-[#2a2d35]">
                  <div className="text-[#a0a3ae]">Top 3 Artists:</div>
                  {recap.topArtists.slice(0, 3).map((a, i) => (
                    <div key={a.name} className="flex justify-between text-[#f6f6f0]">
                      <span>{i + 1}. {a.name}</span>
                      <span className="font-mono text-[#a0a3ae]">{a.hours}h</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
