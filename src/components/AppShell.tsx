import React from 'react';
import { BookOpen, Ruler, Settings, Users, Scissors } from 'lucide-react';

export type NavTab = 'guide' | 'measure' | 'clients' | 'settings';

interface AppShellProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'guide', label: 'Guide', icon: BookOpen },
  { id: 'measure', label: 'Measure', icon: Ruler },
  { id: 'clients', label: 'Clients', icon: Users },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeTab,
  onTabChange,
  children,
}) => {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#1C1917] md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden w-60 shrink-0 flex-col border-r border-[#E7E2DA] bg-white md:flex">
        <div className="flex items-center gap-2.5 border-b border-[#E7E2DA] px-5 py-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C25E3E] text-white">
            <Scissors className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-serif-editorial text-lg font-bold leading-tight text-[#1C1917]">
              StitchGuide
            </h1>
            <p className="text-[11px] font-medium text-[#57534E]">Bespoke Atelier</p>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-1 p-3" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#C25E3E]/10 text-[#C25E3E]'
                    : 'text-[#57534E] hover:bg-[#FAF8F5] hover:text-[#1C1917]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#E7E2DA] p-4 text-[11px] text-[#57534E]">
          Offline-First PWA · Local IndexedDB
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="no-print flex items-center justify-between border-b border-[#E7E2DA] bg-white px-4 py-3 md:hidden">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C25E3E] text-white">
            <Scissors className="h-4 w-4" />
          </div>
          <span className="font-serif-editorial text-base font-bold text-[#1C1917]">
            StitchGuide
          </span>
        </div>
        <span className="rounded-full border border-[#E7E2DA] bg-[#FAF8F5] px-2.5 py-0.5 text-[11px] font-medium text-[#57534E]">
          Offline Ready
        </span>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-20 md:pb-6">{children}</main>

      {/* Mobile Bottom Navigation */}
      <nav
        className="no-print fixed bottom-0 left-0 right-0 z-30 flex border-t border-[#E7E2DA] bg-white/95 backdrop-blur-sm md:hidden"
        aria-label="Mobile navigation"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`flex min-h-[56px] flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                active ? 'text-[#C25E3E]' : 'text-[#57534E]'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
