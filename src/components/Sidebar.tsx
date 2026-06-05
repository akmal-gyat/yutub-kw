import { Home, Compass, PlaySquare, Clock, ThumbsUp, UserCheck, Film, ListVideo } from 'lucide-react';

export type SidebarTab = 'home' | 'subscriptions' | 'my-videos' | 'liked-videos' | 'history';

interface SidebarProps {
  activeTab: SidebarTab;
  setActiveTab: (tab: SidebarTab) => void;
  isOpen: boolean;
}

export default function Sidebar({ activeTab, setActiveTab, isOpen }: SidebarProps) {
  const primaryItems = [
    { id: 'home' as SidebarTab, label: 'Beranda', icon: Home },
    { id: 'subscriptions' as SidebarTab, label: 'Langganan', icon: UserCheck },
  ];

  const secondaryItems = [
    { id: 'my-videos' as SidebarTab, label: 'Video Saya', icon: PlaySquare },
    { id: 'liked-videos' as SidebarTab, label: 'Disukai', icon: ThumbsUp },
    { id: 'history' as SidebarTab, label: 'Riwayat', icon: Clock },
  ];

  const exploreItems = [
    { label: 'Film & Hiburan', icon: Film, category: 'Vlog & Film' },
    { label: 'Teknologi', icon: Compass, category: 'Tech & Gadget' },
  ];

  // If sidebar is collapsed (isOpen === false), we render a mini vertical bar on desktop
  // and hide it completely on mobile.
  // If isOpen === true, we render a full sidebar.
  return (
    <>
      {/* Collapsed Mini Sidebar (Desktop only) */}
      {!isOpen && (
        <aside className="hidden md:flex flex-col items-center py-2 w-18 shrink-0 bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 transition-all duration-200">
          <div className="flex flex-col gap-1 w-full px-1">
            {[...primaryItems, ...secondaryItems].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex flex-col items-center justify-center py-3 px-1 rounded-xl cursor-pointer text-center group transition-colors ${
                    isActive
                      ? 'bg-zinc-100 dark:bg-zinc-800 text-red-600 dark:text-red-500'
                      : 'text-zinc-650 dark:text-zinc-400 hover:bg-zinc-55 dark:hover:bg-zinc-800/60'
                  }`}
                  title={item.label}
                >
                  <Icon className={`w-5 h-5 mb-1 group-hover:scale-105 transition-transform ${isActive ? 'text-red-600 dark:text-red-500' : 'text-zinc-500 dark:text-zinc-450'}`} />
                  <span className="text-[10px] font-medium leading-tight truncate w-full px-0.5">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>
      )}

      {/* Expanded Sidebar (Desktop collapsible & Mobile overlay Drawer) */}
      <aside
        className={`fixed md:sticky top-14 left-0 h-[calc(100vh-3.5rem)] bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 shadow-xl md:shadow-none z-40 transition-all duration-300 w-60 shrink-0 select-none overflow-y-auto ${
          isOpen 
            ? 'translate-x-0' 
            : '-translate-x-full md:hidden'
        }`}
      >
        <div className="p-3 flex flex-col gap-4">
          {/* Section 1: Utama */}
          <div className="flex flex-col gap-0.5">
            {primaryItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-5 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer w-full text-left ${
                    isActive
                      ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white font-semibold'
                      : 'text-zinc-700 dark:text-zinc-350 hover:bg-zinc-50 dark:hover:bg-zinc-800/50'
                  }`}
                >
                  <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-red-600 dark:text-red-500' : 'text-zinc-500 dark:text-zinc-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <hr className="border-t border-zinc-200 dark:border-zinc-800" />

          {/* Section 2: Perpustakaan Pribadi */}
          <div>
            <div className="px-4 mb-2 text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">
              Perpustakaan
            </div>
            <div className="flex flex-col gap-0.5">
              {secondaryItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-5 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer w-full text-left ${
                      isActive
                        ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white font-semibold'
                        : 'text-zinc-700 dark:text-zinc-350 hover:bg-zinc-50 dark:hover:bg-zinc-800/50'
                    }`}
                  >
                    <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-red-600 dark:text-red-500' : 'text-zinc-400'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <hr className="border-t border-zinc-200 dark:border-zinc-800" />

          {/* Section 3: Layanan Tambahan (Visual info) */}
          <div>
            <div className="px-4 mb-2 text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">
              Eksplorasi
            </div>
            <div className="flex flex-col gap-0.5">
              {exploreItems.map((item, index) => {
                const Icon = item.icon;
                return (
                  <div
                    key={index}
                    className="flex items-center gap-5 px-4 py-2 text-sm text-zinc-650 dark:text-zinc-400 rounded-xl"
                  >
                    <Icon className="w-5 h-5 shrink-0 text-zinc-400 dark:text-zinc-500" />
                    <span>{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <hr className="border-t border-zinc-200 dark:border-zinc-800" />

          {/* Footer Sidebar */}
          <div className="px-4 text-[11px] text-zinc-400 dark:text-zinc-500 leading-normal">
            <p className="font-semibold mb-1">© 2026 SpaceTube Inc.</p>
            <p>Dibuat mirip YouTube dengan mode malam elegan, unggah video, & sistem komentar interaktif.</p>
          </div>
        </div>
      </aside>
    </>
  );
}
