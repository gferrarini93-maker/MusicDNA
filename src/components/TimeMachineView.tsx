import { useState } from 'react';
import { HelpCircle, Sparkles, X } from 'lucide-react';
import type { MusicDNAReport } from '../types/musicdna';

interface TimeMachineViewProps {
  report: MusicDNAReport;
  artworkMap: Record<string, string>;
}

const RACE_COLORS = ['#d3ff62', '#b7a0ff', '#ff8eb4', '#84cfcb', '#f5c86b'];

export function TimeMachineView({ report, artworkMap }: TimeMachineViewProps) {
  const recaps = report.yearRecaps;
  const [selectedYear, setSelectedYear] = useState<number>(
    recaps[recaps.length - 1]?.year ?? 2025
  );
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizGuess, setQuizGuess] = useState<string | null>(null);

  const recap = recaps.find((r) => r.year === selectedYear) || recaps[0];
  if (!recap) return null;

  const raceArtists = recap.topArtists.slice(0, 5).map((a) => a.name);
  const finalTotals = recap.artistRaceMonths[recap.artistRaceMonths.length - 1]?.totals || {};
  const maxRaceVal = Math.max(10, ...Object.values(finalTotals));

  return (
    <div className="max-w-[1440px] mx-auto px-6 lg:px-14 py-10 space-y-8">
      {/* Header + Quiz Button */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="text-[10px] font-semibold tracking-[1.4px] text-[#d3ff62]">
            ACT 05 / TIME MACHINE
          </div>
          <h1 className="text-[40px] sm:text-[48px] font-semibold tracking-[-2.4px] text-[#f6f6f0] leading-[1.1]">
            {recap.year}, on repeat.
          </h1>
          <p className="text-[15px] text-[#a0a3ae]">
            Flip through every year in your archive — zero forced slideshows, pure nostalgia.
          </p>
        </div>

        {recap.quiz && (
          <button
            onClick={() => {
              setQuizGuess(null);
              setQuizOpen(true);
            }}
            className="inline-flex items-center gap-2 h-10 px-5 rounded-[20px] bg-[#22271b] border border-[#d3ff62]/40 text-[#d3ff62] text-[12px] font-medium hover:bg-[#2a3120] transition cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
            Play {recap.year} Nostalgia Quiz
          </button>
        )}
      </div>

      {/* Year Pill Selector */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {recaps.map((r) => {
          const active = r.year === recap.year;
          return (
            <button
              key={r.year}
              onClick={() => setSelectedYear(r.year)}
              className={`h-9 px-6 rounded-[18px] text-[12px] font-medium whitespace-nowrap transition cursor-pointer ${
                active
                  ? 'bg-[#d3ff62] text-[#090a0d] font-semibold'
                  : 'bg-[#252830] text-[#f6f6f0] hover:bg-[#313540]'
              }`}
            >
              {r.year}
              {r.isPartial ? '*' : ''}
            </button>
          );
        })}
      </div>

      {/* Year KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 py-2">
        <div>
          <div className="text-[32px] font-medium text-[#d3ff62]">{recap.hours} h</div>
          <div className="text-[12px] text-[#a0a3ae]">Time listened</div>
        </div>
        <div>
          <div className="text-[32px] font-medium text-[#f6f6f0]">
            {recap.validPlays.toLocaleString()}
          </div>
          <div className="text-[12px] text-[#a0a3ae]">Valid plays</div>
        </div>
        <div>
          <div className="text-[32px] font-medium text-[#f6f6f0]">
            {recap.uniqueTracks.toLocaleString()}
          </div>
          <div className="text-[12px] text-[#a0a3ae]">Unique tracks</div>
        </div>
        <div>
          <div className="text-[32px] font-medium text-[#f6f6f0]">
            {recap.longestStreakDays} days
          </div>
          <div className="text-[12px] text-[#a0a3ae]">Longest listening streak</div>
        </div>
      </div>

      {/* Artist Race + Club */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-[22px] bg-[#13151b] p-7 space-y-4">
          <div>
            <h3 className="text-[20px] font-semibold text-[#f6f6f0]">The artist race</h3>
            <p className="text-[12px] text-[#a0a3ae]">Cumulative valid plays · Jan → Dec ({recap.year})</p>
          </div>

          <div className="flex flex-wrap gap-4 text-[11px]">
            {raceArtists.map((name, idx) => (
              <span key={name} className="inline-flex items-center gap-1.5 text-[#a0a3ae]">
                <span className="w-2.5 h-2.5 rounded-[3px]" style={{ backgroundColor: RACE_COLORS[idx] }} />
                {name}
              </span>
            ))}
          </div>

          {/* Cumulative Line Chart SVG */}
          <svg viewBox="0 0 760 200" className="w-full h-48">
            {[0, 0.5, 1].map((lvl, idx) => {
              const y = 170 - lvl * 140;
              return (
                <g key={idx}>
                  <line x1="40" y1={y} x2="740" y2={y} stroke="#2a2d35" strokeWidth="1" />
                  <text x="6" y={y + 4} fill="#a0a3ae" fontSize="10" fontFamily="monospace">
                    {Math.round(lvl * maxRaceVal)}
                  </text>
                </g>
              );
            })}

            {raceArtists.map((name, aIdx) => {
              const pts = recap.artistRaceMonths
                .map((m, mIdx) => {
                  const x = 45 + (mIdx / 11) * 685;
                  const val = m.totals[name] || 0;
                  const y = 170 - (val / maxRaceVal) * 140;
                  return `${x},${y}`;
                })
                .join(' ');
              return (
                <polyline
                  key={name}
                  fill="none"
                  stroke={RACE_COLORS[aIdx]}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={pts}
                />
              );
            })}

            {recap.artistRaceMonths.map((m, mIdx) => (
              <text
                key={m.month}
                x={45 + (mIdx / 11) * 685}
                y="192"
                textAnchor="middle"
                fill="#a0a3ae"
                fontSize="10"
              >
                {m.month}
              </text>
            ))}
          </svg>
        </div>

        {/* Behavioral Club & Intra-Year Phases */}
        <div className="lg:col-span-4 rounded-[22px] bg-[#13151b] p-7 flex flex-col justify-between space-y-5">
          <div className="space-y-2">
            <div className="text-[10px] font-semibold tracking-[1.2px] text-[#d3ff62]">
              {recap.year} BEHAVIORAL CLUB
            </div>
            <div className="text-[26px] font-semibold text-[#f6f6f0] leading-tight">
              {recap.clubName}
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#22271b] text-[#d3ff62] text-[11px] font-medium">
              <Sparkles className="w-3 h-3" /> Role: {recap.clubRole}
            </span>
          </div>

          <div className="space-y-3 pt-3 border-t border-[#2a2d35]">
            <div className="text-[12px] font-semibold text-[#f6f6f0]">Music Evolution Within {recap.year}</div>
            {recap.phases.map((ph) => (
              <div key={ph.label} className="rounded-xl bg-[#090a0d] border border-[#2a2d35] p-3 text-[12px]">
                <div className="flex justify-between text-[#a0a3ae] text-[10px]">
                  <span>{ph.months}</span>
                  <span>{ph.hours}h</span>
                </div>
                <div className="font-semibold text-[#f6f6f0] mt-0.5">{ph.vibeTitle}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Tracks (Exact Play Counts) & Top Albums */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-[22px] bg-[#13151b] p-7 space-y-4">
          <h3 className="text-[18px] font-semibold text-[#f6f6f0]">Top Tracks (Exact Play Counts)</h3>
          <div className="space-y-2.5">
            {recap.topTracks.slice(0, 6).map((t, i) => (
              <div key={`${t.track}-${t.artist}`} className="flex items-center justify-between text-[13px] py-1.5 border-b border-[#2a2d35]/60 last:border-0">
                <div className="truncate pr-4">
                  <span className="text-[#a0a3ae] font-mono mr-2.5">0{i + 1}</span>
                  <span className="text-[#f6f6f0] font-medium">{t.track}</span>
                  <span className="text-[#a0a3ae] ml-2">· {t.artist}</span>
                </div>
                <span className="font-mono text-[#d3ff62] shrink-0">{t.validPlays} plays</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[22px] bg-[#13151b] p-7 space-y-4">
          <h3 className="text-[18px] font-semibold text-[#f6f6f0]">Top Albums Spotlight</h3>
          <div className="space-y-2.5">
            {recap.topAlbums.length > 0 ? (
              recap.topAlbums.slice(0, 6).map((al, i) => {
                const cover = artworkMap[`album:${al.album}|${al.artist}`];
                return (
                  <div key={`${al.album}-${al.artist}`} className="flex items-center justify-between text-[13px] py-1.5 border-b border-[#2a2d35]/60 last:border-0 gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {cover ? (
                        <img
                          src={cover}
                          alt={al.album}
                          className="w-8 h-8 rounded-lg object-cover border border-[#2a2d35] shrink-0"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-lg bg-[#252830] flex items-center justify-center text-[10px] font-mono text-[#a0a3ae] shrink-0">
                          0{i + 1}
                        </div>
                      )}
                      <div className="truncate">
                        <span className="text-[#f6f6f0] font-medium">{al.album}</span>
                        <span className="text-[#a0a3ae] ml-2">· {al.artist}</span>
                      </div>
                    </div>
                    <span className="font-mono text-[#b7a0ff] shrink-0">{al.hours}h</span>
                  </div>
                );
              })
            ) : (
              <div className="text-[13px] text-[#a0a3ae]">Album metadata unavailable in Basic Mode.</div>
            )}
          </div>
        </div>
      </div>

      {/* Nostalgia Quiz Modal */}
      {quizOpen && recap.quiz && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-[22px] bg-[#13151b] border border-[#2a2d35] p-7 space-y-5 relative">
            <button
              onClick={() => setQuizOpen(false)}
              className="absolute top-5 right-5 text-[#a0a3ae] hover:text-[#f6f6f0] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="text-[10px] font-semibold tracking-[1.2px] text-[#d3ff62]">
              NOSTALGIA QUIZ · {recap.year}
            </div>
            <h3 className="text-[22px] font-semibold text-[#f6f6f0] leading-snug">
              {recap.quiz.question}
            </h3>
            <div className="space-y-2.5">
              {recap.quiz.options.map((opt) => {
                const isSelected = quizGuess === opt;
                const isCorrect = opt === recap.quiz!.correctArtist;
                let cls = 'bg-[#252830] border-[#2a2d35] text-[#f6f6f0] hover:border-[#a0a3ae]';
                if (quizGuess) {
                  if (isCorrect) cls = 'bg-[#22271b] border-[#d3ff62] text-[#d3ff62]';
                  else if (isSelected) cls = 'bg-rose-950/40 border-[#ff8eb4] text-[#ff8eb4]';
                }
                return (
                  <button
                    key={opt}
                    onClick={() => setQuizGuess(opt)}
                    className={`w-full text-left px-4 py-3 rounded-xl border text-[13px] font-medium transition cursor-pointer ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {quizGuess && (
              <div className="text-[13px] text-[#a0a3ae] pt-2">
                {quizGuess === recap.quiz.correctArtist
                  ? `Spot on! ${recap.quiz.correctArtist} led your ${recap.year} soundtrack.`
                  : `Close! Your #1 in ${recap.year} was ${recap.quiz.correctArtist}.`}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
