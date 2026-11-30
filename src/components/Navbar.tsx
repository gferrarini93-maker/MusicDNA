export type NavTab = 'import' | 'dna' | 'eras' | 'diversity' | 'habits' | 'timemachine' | 'explorer';

interface NavbarProps {
  activeTab: NavTab;
  hasReport: boolean;
  onSelectTab: (tab: NavTab) => void;
  onShare: () => void;
  onLoadSample: () => void;
}

const TABS: { id: NavTab; label: string }[] = [
  { id: 'dna', label: 'DNA today' },
  { id: 'eras', label: 'Musical eras' },
  { id: 'diversity', label: 'Diversity' },
  { id: 'habits', label: 'Habits' },
  { id: 'timemachine', label: 'Time machine' },
  { id: 'explorer', label: 'Explorer' },
];

export function Navbar({ activeTab, hasReport, onSelectTab, onShare, onLoadSample }: NavbarProps) {
  return (
    <header className="w-full max-w-[1440px] mx-auto px-6 lg:px-14">
      <div className="h-[88px] flex items-center justify-between gap-4 border-b border-[#2a2d35]">
        {/* Brand: 5 Sound Bars + groove / MUSIC DNA */}
        <button
          onClick={() => onSelectTab('import')}
          className="flex items-center gap-3.5 group text-left cursor-pointer"
        >
          <div className="flex items-center gap-[3px] h-8">
            <span className="w-[3px] h-[12px] rounded-[2px] bg-[#d3ff62] transition-all group-hover:h-[18px]" />
            <span className="w-[3px] h-[24px] rounded-[2px] bg-[#d3ff62] transition-all group-hover:h-[14px]" />
            <span className="w-[3px] h-[32px] rounded-[2px] bg-[#d3ff62]" />
            <span className="w-[3px] h-[19px] rounded-[2px] bg-[#d3ff62] transition-all group-hover:h-[26px]" />
            <span className="w-[3px] h-[10px] rounded-[2px] bg-[#d3ff62] transition-all group-hover:h-[16px]" />
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="text-[28px] font-bold tracking-[-1.4px] text-[#f6f6f0] leading-none">
              groove
            </span>
            <span className="text-[10px] font-medium tracking-[0.06em] text-[#a0a3ae] hidden sm:inline">
              / MUSIC DNA
            </span>
          </div>
        </button>

        {/* Center Pills (when dataset loaded) */}
        {hasReport && (
          <nav className="hidden lg:flex items-center gap-1">
            {TABS.map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => onSelectTab(t.id)}
                  className={`h-10 px-5 rounded-[20px] text-[12px] font-medium transition cursor-pointer ${
                    active
                      ? 'bg-[#22271b] text-[#d3ff62]'
                      : 'text-[#a0a3ae] hover:text-[#f6f6f0] hover:bg-[#13151b]'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </nav>
        )}

        {/* Right CTA */}
        <div>
          {hasReport ? (
            <button
              onClick={onShare}
              className="h-10 px-6 rounded-[20px] bg-[#d3ff62] text-[#090a0d] text-[12px] font-medium hover:brightness-95 transition cursor-pointer"
            >
              Share my DNA ↗
            </button>
          ) : (
            <button
              onClick={onLoadSample}
              className="h-10 px-6 rounded-[20px] bg-[#13151b] border border-[#2a2d35] text-[#f6f6f0] text-[12px] font-medium hover:border-[#d3ff62] transition cursor-pointer"
            >
              Explore with Sample Data ↗
            </button>
          )}
        </div>
      </div>

      {/* Mobile / Tablet Nav */}
      {hasReport && (
        <nav className="flex lg:hidden items-center gap-1.5 overflow-x-auto py-3 border-b border-[#2a2d35]">
          {TABS.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => onSelectTab(t.id)}
                className={`h-9 px-4 rounded-[18px] text-[12px] font-medium whitespace-nowrap transition cursor-pointer ${
                  active ? 'bg-[#22271b] text-[#d3ff62]' : 'text-[#a0a3ae] bg-[#13151b]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
