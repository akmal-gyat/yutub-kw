import React, { useState, useRef, useEffect } from 'react';
import { Search, Bell, Video, Moon, Sun, X, Menu, User } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface HeaderProps {
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  onSearch: (query: string) => void;
  onUploadClick: () => void;
  onHomeClick: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onMenuToggle: () => void;
}

export default function Header({
  darkMode,
  setDarkMode,
  onSearch,
  onUploadClick,
  onHomeClick,
  searchQuery,
  setSearchQuery,
  onMenuToggle,
}: HeaderProps) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  // Simple static search suggestions
  const allSuggestions = [
    "Review AI terbaru",
    "Solo camping",
    "Blender Sintel full movie",
    "Lagu akustik klasik",
    "Kisah kelinci lucu",
    "Termodinamika fisika dasar",
    "Gitar akustik instrumental",
    "TeknoPedia humanoid robot"
  ];

  const filteredSuggestions = searchQuery.trim()
    ? allSuggestions.filter(s => s.toLowerCase().includes(searchQuery.toLowerCase()))
    : allSuggestions.slice(0, 4);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchQuery);
    setShowSuggestions(false);
  };

  const handleSuggestionClick = (val: string) => {
    setSearchQuery(val);
    onSearch(val);
    setShowSuggestions(false);
  };

  return (
    <header className="sticky top-0 z-50 flex items-center justify-between px-4 h-14 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 transition-colors duration-200 select-none">
      {/* Kiri: Menu & Logo */}
      <div className="flex items-center gap-3">
        <button 
          onClick={onMenuToggle}
          id="menu-toggle-btn"
          className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full cursor-pointer text-zinc-700 dark:text-zinc-300 transition-colors"
          title="Menu utama"
        >
          <Menu className="w-5 h-5" />
        </button>
        
        <div 
          onClick={onHomeClick}
          id="brand-logo"
          className="flex items-center gap-1.5 cursor-pointer"
        >
          {/* Logo YouTube-like */}
          <div className="bg-red-600 text-white p-1.5 px-2.5 rounded-xl font-bold flex items-center justify-center shadow-sm">
            <svg 
              className="w-4 h-4 fill-current mr-0.5" 
              viewBox="0 0 24 24"
            >
              <path d="M8 5v14l11-7z" strokeWidth="2" strokeLinejoin="miter" />
            </svg>
            <span className="text-sm tracking-tight font-extrabold select-none">Tube</span>
          </div>
          <span className="hidden sm:inline font-sans text-lg font-bold tracking-tighter text-zinc-900 dark:text-white">
            Space
          </span>
        </div>
      </div>

      {/* Tengah: Search Area */}
      <form 
        onSubmit={handleSearchSubmit}
        className="relative flex-1 max-w-[600px] mx-4 flex items-center"
      >
        <div className="relative flex items-center w-full">
          <input
            type="text"
            placeholder="Cari video..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            id="search-input-box"
            className="w-full h-9 pl-4 pr-10 rounded-l-full border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 focus:bg-white dark:focus:bg-zinc-950 text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-150"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                onSearch("");
              }}
              id="clear-search-btn"
              className="absolute right-3 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        
        <button
          type="submit"
          id="search-submit-btn"
          className="h-9 px-6 bg-zinc-100 dark:bg-zinc-800 border-y border-r border-zinc-300 dark:border-zinc-700 rounded-r-full hover:bg-zinc-200 dark:hover:bg-zinc-700 flex items-center justify-center transition-colors cursor-pointer text-zinc-600 dark:text-zinc-300"
          title="Cari"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Suggestions Dropdown */}
        <AnimatePresence>
          {showSuggestions && filteredSuggestions.length > 0 && (
            <motion.div
              ref={suggestionsRef}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 5 }}
              transition={{ duration: 0.12 }}
              id="search-suggestions-dropdown"
              className="absolute top-10 left-0 right-0 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl shadow-lg z-50 py-2 scrollbar-none"
            >
              <div className="px-3 pb-1 text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                Saran Pencarian
              </div>
              {filteredSuggestions.map((item, idx) => (
                <div
                  key={idx}
                  onClick={() => handleSuggestionClick(item)}
                  className="flex items-center gap-3 px-4 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-700 cursor-pointer text-sm text-zinc-800 dark:text-zinc-200"
                >
                  <Search className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </form>

      {/* Kanan: Fitur / Menu Pengguna */}
      <div className="flex items-center gap-1 sm:gap-2">
        {/* Dark Mode Toggle */}
        <button
          type="button"
          onClick={() => setDarkMode(!darkMode)}
          id="dark-mode-toggle-btn"
          className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full cursor-pointer text-zinc-700 dark:text-zinc-300 transition-colors"
          title={darkMode ? "Aktifkan Mode Terang" : "Aktifkan Mode Gelap"}
        >
          <motion.div
            initial={false}
            animate={{ rotate: darkMode ? 180 : 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
          >
            {darkMode ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5" />}
          </motion.div>
        </button>

        {/* Upload Button */}
        <button
          type="button"
          onClick={onUploadClick}
          id="upload-video-trigger-btn"
          className="flex items-center gap-1 px-3 py-1.5 sm:px-4 bg-red-600 hover:bg-red-700 text-white rounded-full font-medium text-xs sm:text-sm cursor-pointer shadow-sm active:scale-95 transition-all text-center"
          title="Unggah Video Baru"
        >
          <Video className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">Unggah</span>
        </button>

        {/* Notification Bell (Visual Only) */}
        <button
          type="button"
          id="notification-bell-btn"
          className="relative p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full cursor-pointer text-zinc-700 dark:text-zinc-300 transition-colors"
          title="Notifikasi"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
        </button>

        {/* Profile Avatar */}
        <div 
          id="profile-avatar-container"
          className="w-8 h-8 rounded-full ml-1 overflow-hidden border border-zinc-200 dark:border-zinc-700 bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center text-zinc-600 dark:text-zinc-300"
          title="Akun Saya"
        >
          <img 
            src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop" 
            alt="User Avatar"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
            onError={(e) => {
              // Fallback
              (e.currentTarget as HTMLImageElement).style.display = 'none';
            }}
          />
          <User className="w-4 h-4 absolute pointer-events-none" />
        </div>
      </div>
    </header>
  );
}
