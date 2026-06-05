import { useState, useEffect } from 'react';
import Header from './components/Header';
import Sidebar, { SidebarTab } from './components/Sidebar';
import VideoCard from './components/VideoCard';
import VideoDetail from './components/VideoDetail';
import UploadModal from './components/UploadModal';
import { CATEGORIES, Video, VideoComment } from './types';
import { INITIAL_VIDEOS } from './mockData';
import { Sparkles, Trash2, VideoOff, CheckSquare, Plus, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // -----------------------------------------
  // State Initialization
  // -----------------------------------------
  const [videos, setVideos] = useState<Video[]>([]);
  const [activeTab, setActiveTab] = useState<SidebarTab>('home');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFilter, setSearchFilter] = useState('');
  const [currentPlayingVideo, setCurrentPlayingVideo] = useState<Video | null>(null);
  const [darkMode, setDarkMode] = useState(true); // Default to Dark Mode for Cinematic feel!
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [watchHistoryIds, setWatchHistoryIds] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // -----------------------------------------
  // Lifecycle & Storage Synchronization
  // -----------------------------------------
  useEffect(() => {
    // 1. Get/Set Dark Mode
    const savedTheme = localStorage.getItem('mytube_theme');
    if (savedTheme) {
      setDarkMode(savedTheme === 'dark');
    } else {
      localStorage.setItem('mytube_theme', 'dark');
    }

    // 2. Get/Set Videos list
    const savedVideos = localStorage.getItem('mytube_videos');
    if (savedVideos) {
      try {
        setVideos(JSON.parse(savedVideos));
      } catch (err) {
        setVideos(INITIAL_VIDEOS);
      }
    } else {
      setVideos(INITIAL_VIDEOS);
      localStorage.setItem('mytube_videos', JSON.stringify(INITIAL_VIDEOS));
    }

    // 3. Get/Set Watch History
    const savedHistory = localStorage.getItem('mytube_history');
    if (savedHistory) {
      try {
        setWatchHistoryIds(JSON.parse(savedHistory));
      } catch (err) {}
    }
  }, []);

  // Save changes to localStorage whenever videos change
  const syncVideosToStorage = (updatedVideos: Video[]) => {
    setVideos(updatedVideos);
    localStorage.setItem('mytube_videos', JSON.stringify(updatedVideos));
  };

  // Sync dark theme to root html element and localStorage
  useEffect(() => {
    localStorage.setItem('mytube_theme', darkMode ? 'dark' : 'light');
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Show customized floating visual toast alerts
  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // -----------------------------------------
  // Interaction Actions
  // -----------------------------------------

  // Watch Video triggers
  const handleVideoPlay = (video: Video) => {
    setCurrentPlayingVideo(video);
    
    // Simulate updating view count
    const updated = videos.map(v => {
      if (v.id === video.id) {
        return { ...v, views: v.views + 1 };
      }
      return v;
    });
    syncVideosToStorage(updated);

    // Save playing details context
    const isAlreadyInHistory = watchHistoryIds.includes(video.id);
    let nextHistory = [...watchHistoryIds];
    if (isAlreadyInHistory) {
      nextHistory = nextHistory.filter(id => id !== video.id);
    }
    nextHistory.unshift(video.id); // add to top
    setWatchHistoryIds(nextHistory);
    localStorage.setItem('mytube_history', JSON.stringify(nextHistory));
  };

  // Subscribe channel updates
  const handleSubscribeToggle = (videoId: string) => {
    const targetVideo = videos.find(v => v.id === videoId);
    if (!targetVideo) return;

    const nextSubscribed = !targetVideo.isSubscribed;
    const authorName = targetVideo.channelName;

    // Mutate subscriber base on state
    const updated = videos.map(v => {
      if (v.channelName === authorName) {
        // Format subscriber counter text
        let countNum = parseFloat(v.subscriberCount.replace(/[A-Z]/gi, ''));
        const unit = v.subscriberCount.replace(/[0-9.]/g, '');
        
        if (nextSubscribed) {
          countNum += 0.1; // simulate bump
        } else {
          countNum -= 0.1;
        }

        const nextCountStr = `${countNum.toFixed(1)}${unit}`;
        return {
          ...v,
          isSubscribed: nextSubscribed,
          subscriberCount: nextCountStr
        };
      }
      return v;
    });

    syncVideosToStorage(updated);
    
    // Also update currently playing state immediately
    if (currentPlayingVideo && currentPlayingVideo.channelName === authorName) {
      // Find updated values to bind
      const freshBinding = updated.find(v => v.id === videoId);
      if (freshBinding) setCurrentPlayingVideo(freshBinding);
    }

    showToast(nextSubscribed ? `Berhasil berlangganan ke ${authorName}` : `Batal berlangganan dari ${authorName}`);
  };

  // Like & Dislike toggles
  const handleLikeToggle = (videoId: string, action: 'like' | 'dislike') => {
    const updated = videos.map(v => {
      if (v.id === videoId) {
        let nextLikes = v.likes;
        let nextLikedByUser: 'like' | 'dislike' | null = null;

        if (action === 'like') {
          if (v.likedByUser === 'like') {
            nextLikes = Math.max(0, v.likes - 1);
            nextLikedByUser = null;
          } else {
            nextLikes = v.likes + 1;
            nextLikedByUser = 'like';
          }
        } else { // dislike
          if (v.likedByUser === 'dislike') {
            nextLikedByUser = null;
          } else {
            if (v.likedByUser === 'like') {
              nextLikes = Math.max(0, v.likes - 1);
            }
            nextLikedByUser = 'dislike';
          }
        }

        return {
          ...v,
          likes: nextLikes,
          likedByUser: nextLikedByUser
        };
      }
      return v;
    });

    syncVideosToStorage(updated);

    if (currentPlayingVideo && currentPlayingVideo.id === videoId) {
      const fresh = updated.find(v => v.id === videoId);
      if (fresh) setCurrentPlayingVideo(fresh);
    }
  };

  // Add active user Comment
  const handleAddComment = (videoId: string, text: string) => {
    const newComment: VideoComment = {
      id: "cur_" + Date.now(),
      author: "Pengguna (Anda)",
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop",
      text: text,
      timestamp: "1 detik yang lalu",
      likes: 0,
      likedByUser: false
    };

    const updated = videos.map(v => {
      if (v.id === videoId) {
        return {
          ...v,
          comments: [newComment, ...v.comments]
        };
      }
      return v;
    });

    syncVideosToStorage(updated);

    if (currentPlayingVideo && currentPlayingVideo.id === videoId) {
      const fresh = updated.find(v => v.id === videoId);
      if (fresh) setCurrentPlayingVideo(fresh);
    }

    showToast("Komentar Anda berhasil ditambahkan!");
  };

  // Delete comment from video
  const handleDeleteComment = (videoId: string, commentId: string) => {
    const updated = videos.map(v => {
      if (v.id === videoId) {
        return {
          ...v,
          comments: v.comments.filter(c => c.id !== commentId)
        };
      }
      return v;
    });

    syncVideosToStorage(updated);

    if (currentPlayingVideo && currentPlayingVideo.id === videoId) {
      const fresh = updated.find(v => v.id === videoId);
      if (fresh) setCurrentPlayingVideo(fresh);
    }

    showToast("Komentar berhasil dihapus.");
  };

  // Like comment
  const handleLikeComment = (videoId: string, commentId: string) => {
    const updated = videos.map(v => {
      if (v.id === videoId) {
        return {
          ...v,
          comments: v.comments.map(c => {
            if (c.id === commentId) {
              const nextLiked = !c.likedByUser;
              return {
                ...c,
                likedByUser: nextLiked,
                likes: nextLiked ? c.likes + 1 : Math.max(0, c.likes - 1)
              };
            }
            return c;
          })
        };
      }
      return v;
    });

    syncVideosToStorage(updated);

    if (currentPlayingVideo && currentPlayingVideo.id === videoId) {
      const fresh = updated.find(v => v.id === videoId);
      if (fresh) setCurrentPlayingVideo(fresh);
    }
  };

  // Reset entire state / storage helper
  const handleResetStorage = () => {
    if (confirm("Apakah Anda yakin ingin menyetel ulang data feed video, tontonan, riwayat, dan komentar kembali ke pengaturan awal?")) {
      localStorage.removeItem('mytube_videos');
      localStorage.removeItem('mytube_history');
      setVideos(INITIAL_VIDEOS);
      setWatchHistoryIds([]);
      setCurrentPlayingVideo(null);
      setSelectedCategory('Semua');
      setSearchQuery('');
      setSearchFilter('');
      setActiveTab('home');
      showToast("Data web berhasil disetel ulang!");
    }
  };

  // Clear specific history tab
  const handleClearHistory = () => {
    if (confirm("Kosongkan semua riwayat video yang pernah Anda tonton?")) {
      setWatchHistoryIds([]);
      localStorage.removeItem('mytube_history');
      showToast("Riwayat tontonan Anda berhasil dibersihkan.");
    }
  };

  // Handlers for video Upload success modal callback
  const handleUploadSuccess = (newVideo: Video) => {
    const updated = [newVideo, ...videos];
    syncVideosToStorage(updated);
    setShowUploadModal(false);
    showToast("Hebat! Video Anda berhasil diterbitkan ke halaman Beranda!");
    
    // Take user to home feed immediately to see their newly added premium video
    setActiveTab('home');
    setSelectedCategory('Semua');
    setCurrentPlayingVideo(null);
  };

  // -----------------------------------------
  // Filtering & Rendering Selection Engines
  // -----------------------------------------

  // 1. Sidebar Tab active mapping filter
  let renderedVideos = [...videos];
  if (activeTab === 'subscriptions') {
    renderedVideos = renderedVideos.filter(v => v.isSubscribed);
  } else if (activeTab === 'my-videos') {
    renderedVideos = renderedVideos.filter(v => v.channelName.includes('(Anda)'));
  } else if (activeTab === 'liked-videos') {
    renderedVideos = renderedVideos.filter(v => v.likedByUser === 'like');
  } else if (activeTab === 'history') {
    // Show in chronological watch order matching watchHistoryIds
    renderedVideos = watchHistoryIds
      .map(id => videos.find(v => v.id === id))
      .filter((v): v is Video => !!v);
  }

  // 2. Category Chips highlight filter (Only when not history, or subsciptions etc to keep content neat, or generally of home tab)
  if (activeTab === 'home' && selectedCategory !== 'Semua') {
    renderedVideos = renderedVideos.filter(v => v.category === selectedCategory);
  }

  // 3. Search query keyword filter
  if (searchFilter.trim() !== '') {
    const rawFilter = searchFilter.trim().toLowerCase();
    renderedVideos = renderedVideos.filter(v => 
      v.title.toLowerCase().includes(rawFilter) ||
      v.channelName.toLowerCase().includes(rawFilter) ||
      v.description.toLowerCase().includes(rawFilter)
    );
  }

  // Calculate related recommended stack sidebar for the Details page (exclude active video itself)
  const relatedVideosList = currentPlayingVideo
    ? videos.filter(v => v.id !== currentPlayingVideo.id).slice(0, 5)
    : [];

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-200 bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50 ${darkMode ? 'dark' : ''}`}>
      
      {/* Header Panel */}
      <Header
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        onSearch={setSearchFilter}
        onUploadClick={() => setShowUploadModal(true)}
        onHomeClick={() => {
          setCurrentPlayingVideo(null);
          setSearchFilter('');
          setSearchQuery('');
          setSelectedCategory('Semua');
          setActiveTab('home');
        }}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onMenuToggle={() => setIsSidebarOpen(!isSidebarOpen)}
      />

      {/* Floating alert toasts */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 35, scale: 0.9 }}
            className="fixed bottom-6 right-6 z-50 bg-zinc-900/95 dark:bg-white/95 text-white dark:text-zinc-950 px-5 py-3 rounded-2xl shadow-xl font-bold text-xs sm:text-sm border border-zinc-800 dark:border-zinc-250 flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-red-500 animate-pulse" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 flex items-stretch">
        
        {/* Navigation Sidebar Drawer */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            setCurrentPlayingVideo(null); // return to lists when nav active
            setSearchFilter('');
            setSearchQuery('');
            setSelectedCategory('Semua');
          }}
          isOpen={isSidebarOpen}
        />

        {/* Content Portal Area */}
        <main className="flex-1 overflow-y-auto px-4 py-4 md:px-6">

          {/* Render Mode A: Video Details Screen */}
          {currentPlayingVideo ? (
            <VideoDetail
              video={currentPlayingVideo}
              relatedVideos={relatedVideosList}
              onBack={() => setCurrentPlayingVideo(null)}
              onVideoClick={handleVideoPlay}
              onSubscribeToggle={handleSubscribeToggle}
              onLikeToggle={handleLikeToggle}
              onAddComment={handleAddComment}
              onDeleteComment={handleDeleteComment}
              onLikeComment={handleLikeComment}
            />
          ) : (
            /* Render Mode B: Video Grid Browse Screen */
            <div className="flex flex-col gap-5 w-full max-w-7xl mx-auto">
              
              {/* Category tags bar and title menu (Only visible on main default home view) */}
              {activeTab === 'home' && !searchFilter && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none select-none">
                  {CATEGORIES.map((categoryName, idx) => {
                    const isSelected = selectedCategory === categoryName;
                    return (
                      <button
                        key={idx}
                        onClick={() => setSelectedCategory(categoryName)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-bold shadow-sm'
                            : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                        }`}
                      >
                        {categoryName}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Browse title block */}
              <div className="flex items-center justify-between mt-1 px-1">
                <div className="flex flex-col">
                  <h1 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-900 dark:text-white capitalize">
                    {searchFilter ? `Hasil Pencarian: "${searchFilter}"` : (
                      activeTab === 'home' ? selectedCategory : (
                        activeTab === 'subscriptions' ? 'Berlangganan' : (
                          activeTab === 'my-videos' ? 'Koleksi Video Saya' : (
                            activeTab === 'liked-videos' ? 'Video Disukai' : 'Riwayat Tontonan'
                          )
                        )
                      )
                    )}
                  </h1>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                    {renderedVideos.length} video ditemukan untuk Anda
                  </p>
                </div>

                {/* Additional controls like clear host history */}
                {activeTab === 'history' && renderedVideos.length > 0 && (
                  <button
                    onClick={handleClearHistory}
                    className="flex items-center gap-1 text-xs font-semibold text-rose-500 hover:text-rose-600 transition-colors bg-rose-50 dark:bg-rose-950/20 px-3.5 py-1.5 rounded-full cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Kosongkan Riwayat</span>
                  </button>
                )}

                {/* Reset entire platform storage setting debug buttons in footer */}
                <button
                  type="button"
                  onClick={handleResetStorage}
                  title="Mulai Ulang Database Demo"
                  className="p-2 text-xs text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300 flex items-center gap-1 rounded-full hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors font-medium border border-zinc-200 dark:border-zinc-800/80 cursor-pointer cursor-pointers"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline text-[10px]">Setel Ulang Data</span>
                </button>
              </div>

              {/* Video Grid items */}
              {renderedVideos.length === 0 ? (
                /* Empty state */
                <div className="flex flex-col items-center justify-center text-center py-24 gap-4 max-w-sm mx-auto">
                  <div className="p-4 bg-zinc-50 dark:bg-zinc-900 rounded-full text-zinc-400 dark:text-zinc-500">
                    <VideoOff className="w-12 h-12" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white">
                      {activeTab === 'subscriptions' ? "Belum berlangganan" : (
                        activeTab === 'my-videos' ? "Belum mengunggah karya" : (
                          activeTab === 'liked-videos' ? "Belum menyukai video" : (
                            activeTab === 'history' ? "Riwayat tontonan kosong" : "Video Tidak Ditemukan"
                          )
                        )
                      )}
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 leading-normal">
                      {activeTab === 'subscriptions' && "Video dari channel yang Anda subscribe akan tampil di halaman tab menu ini."}
                      {activeTab === 'my-videos' && "Gunakan tombol merah 'Unggah' di bagian kanan atas untuk memasukkan video kustom Anda."}
                      {activeTab === 'liked-videos' && "Sukai berbagai video favorit Anda agar terdaftar rapi pada halaman visual ini."}
                      {activeTab === 'history' && "Tonton video seru kami agar terekam secara otomatis dalam urutan riwayat Anda."}
                      {activeTab === 'home' && "Coba hilangkan filter pencarian aktif Anda atau cari kata kunci lain yang cocok."}
                    </p>
                  </div>

                  {activeTab === 'home' && (searchFilter || selectedCategory !== 'Semua') && (
                    <button
                      onClick={() => {
                        setSearchFilter('');
                        setSearchQuery('');
                        setSelectedCategory('Semua');
                      }}
                      className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-full font-bold text-xs sm:text-sm cursor-pointer shadow-sm transition-transform active:scale-95"
                    >
                      Reset Filter Pencarian
                    </button>
                  )}

                  {activeTab === 'my-videos' && (
                    <button
                      onClick={() => setShowUploadModal(true)}
                      className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-full font-bold text-xs sm:text-sm cursor-pointer shadow-sm transition-transform active:scale-95 flex items-center gap-1"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Unggah Sekarang</span>
                    </button>
                  )}
                </div>
              ) : (
                /* Dynamic standard bento grid */
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-7 animate-fade-in pb-16">
                  {renderedVideos.map((videoItem) => (
                    <VideoCard
                      key={videoItem.id}
                      video={videoItem}
                      onClick={() => handleVideoPlay(videoItem)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Upload Video Trigger Dialog Modal */}
      <AnimatePresence>
        {showUploadModal && (
          <UploadModal
            onClose={() => setShowUploadModal(false)}
            onUploadSuccess={handleUploadSuccess}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
