import { RotateCcw } from 'lucide-react';

export type NavTab = 'import' | 'dna' | 'eras' | 'diversity' | 'habits' | 'albums' | 'timemachine' | 'explorer';

interface NavbarProps {
  activeTab: NavTab;
  hasReport: boolean;
  onSelectTab: (tab: NavTab) => void;
  onReset: () => void;
  onShare: () => void;
  onLoadSample: () => void;
}

const TABS: { id: NavTab; label: string }[] = [
  { id: 'dna', label: 'DNA today' },
  { id: 'eras', label: 'Musical eras' },
  { id: 'diversity', label: 'Diversity' },
  { id: 'habits', label: 'Habits' },
  { id: 'albums', label: 'Albums & Mix' },
  { id: 'timemachine', label: 'Time machine' },
  { id: 'explorer', label: 'Explorer' },
];

export function Navbar({
  activeTab,
  hasReport,
  onSelectTab,
  onReset,
  onShare,
  onLoadSample,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 w-full bg-[#090a0d]/75 backdrop-blur-xl border-b border-[#2a2d35]/80 transition-colors">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-14">
        <div className="h-[80px] flex items-center justify-between gap-4">
          {/* Brand: 5 Sound Bars + GrooveDNA */}
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-3.5 group text-left cursor-pointer"
          >
            <div className="flex items-center gap-[3px] h-8">
              <span className="w-[3px] h-[12px] rounded-[2px] bg-[#d3ff62] transition-all duration-300 group-hover:h-[18px]" />
              <span className="w-[3px] h-[24px] rounded-[2px] bg-[#d3ff62] transition-all duration-300 group-hover:h-[14px]" />
              <span className="w-[3px] h-[32px] rounded-[2px] bg-[#d3ff62]" />
              <span className="w-[3px] h-[19px] rounded-[2px] bg-[#d3ff62] transition-all duration-300 group-hover:h-[26px]" />
              <span className="w-[3px] h-[10px] rounded-[2px] bg-[#d3ff62] transition-all duration-300 group-hover:h-[16px]" />
            </div>
            <span className="text-[24px] font-bold tracking-[-1.2px] text-[#f6f6f0] leading-none">
              GrooveDNA
            </span>
          </button>

          {/* Center Pills (sticky scroll-spy navigation) */}
          {hasReport && (
            <nav className="hidden lg:flex items-center gap-1">
              {TABS.map((t) => {
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => onSelectTab(t.id)}
                    className={`h-9 px-4 rounded-[20px] text-[12px] font-medium transition-all duration-200 cursor-pointer ${
                      active
                        ? 'bg-[#22271b] text-[#d3ff62] shadow-sm shadow-[#d3ff62]/10'
                        : 'text-[#a0a3ae] hover:text-[#f6f6f0] hover:bg-[#13151b]/80'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </nav>
          )}

          {/* Right Actions */}
          <div className="flex items-center gap-2.5">
            {hasReport ? (
              <>
                <button
                  onClick={onReset}
                  title="Load another export"
                  className="h-9 px-3.5 rounded-[18px] bg-[#13151b] border border-[#2a2d35] text-[#a0a3ae] hover:text-[#f6f6f0] hover:border-[#3d424d] text-[12px] font-medium inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">New export</span>
                </button>
                <button
                  onClick={onShare}
                  className="h-9 px-5 rounded-[20px] bg-[#d3ff62] text-[#090a0d] text-[12px] font-semibold hover:brightness-95 active:scale-[0.98] transition cursor-pointer"
                >
                  Share my DNA ↗
                </button>
              </>
            ) : (
              <button
                onClick={onLoadSample}
                className="h-9 px-5 rounded-[20px] bg-[#13151b] border border-[#2a2d35] text-[#f6f6f0] text-[12px] font-medium hover:border-[#d3ff62] transition cursor-pointer"
              >
                Explore Sample Data ↗
              </button>
            )}
          </div>
        </div>

        {/* Mobile / Tablet Sticky Nav */}
        {hasReport && (
          <nav className="flex lg:hidden items-center gap-1.5 overflow-x-auto pb-3">
            {TABS.map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => onSelectTab(t.id)}
                  className={`h-8 px-4 rounded-[18px] text-[12px] font-medium whitespace-nowrap transition cursor-pointer ${
                    active ? 'bg-[#22271b] text-[#d3ff62]' : 'text-[#a0a3ae] bg-[#13151b]'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </header>
  );
}
