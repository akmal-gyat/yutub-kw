import React, { useState, useRef } from 'react';
import { X, UploadCloud, Film, Image as ImageIcon, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { CATEGORIES, Video } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface UploadModalProps {
  onClose: () => void;
  onUploadSuccess: (newVideo: Video) => void;
}

export default function UploadModal({ onClose, onUploadSuccess }: UploadModalProps) {
  const [dragActive, setDragActive] = useState(false);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string>('');
  
  // Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[1]); // Default to first actual category
  const [thumbnailOption, setThumbnailOption] = useState<'preset' | 'custom'>('preset');
  const [customThumbnailUrl, setCustomThumbnailUrl] = useState('');
  const [selectedPresetIndex, setSelectedPresetIndex] = useState(0);

  // Upload state
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'progress' | 'processing' | 'done'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Preset thumbnails from Unsplash based on modern topics
  const presetThumbnails = [
    { name: "Minuman Kopi & Santai", url: "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=800&auto=format&fit=crop" },
    { name: "Pemandangan Alam Terbuka", url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop" },
    { name: "Gawai & Laptop Futuristik", url: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&auto=format&fit=crop" },
    { name: "Game Stasiun & LED Neon", url: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&auto=format&fit=crop" },
    { name: "Konser Malam & Lampu Sorot", url: "https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?w=800&auto=format&fit=crop" }
  ];

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      validateAndSetFile(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (file: File) => {
    setErrorMsg('');
    const isValidType = file.type.startsWith('video/');
    if (!isValidType) {
      setErrorMsg('Format file tidak didukung! Pastikan Anda memilih file video (MP4, WebM, dll).');
      return;
    }
    setVideoFile(file);
    // Create local object URL for preview and playability
    const urlObj = URL.createObjectURL(file);
    setVideoUrl(urlObj);
    // Suggest title automatically from file name
    const cleanTitle = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " ");
    setTitle(cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1));
  };

  const startUploadMock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoUrl) {
      setErrorMsg('Harap pilih file video terlebih dahulu!');
      return;
    }
    if (!title.trim()) {
      setErrorMsg('Judul video tidak boleh kosong!');
      return;
    }

    setIsUploading(true);
    setUploadStatus('progress');
    setUploadProgress(10);

    // Increment progress simulation
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(interval);
          setUploadStatus('processing');
          
          // Simulation processing stage
          setTimeout(() => {
            setUploadStatus('done');
            setIsUploading(false);
            
            // Build the final Video object
            const chosenThumbnail = thumbnailOption === 'preset' 
              ? presetThumbnails[selectedPresetIndex].url 
              : (customThumbnailUrl.trim() || presetThumbnails[0].url);

            const videoId = "u_" + Date.now();
            const newVideo: Video = {
              id: videoId,
              title: title.trim(),
              description: description.trim() || 'Tidak ada deskripsi.',
              videoUrl: videoUrl,
              thumbnailUrl: chosenThumbnail,
              duration: "03:15", // placeholder duration
              views: 1, // New video starts with 1 view
              uploadDate: "Baru saja",
              category: category,
              likes: 0,
              dislikes: 0,
              likedByUser: null,
              channelName: "Pembuat Karya (Anda)",
              channelAvatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop",
              subscriberCount: "1",
              isSubscribed: false,
              comments: []
            };

            onUploadSuccess(newVideo);
          }, 1500);

          return 100;
        }
        return prev + 15;
      });
    }, 300);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs transition-opacity duration-200">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ type: "spring", duration: 0.3 }}
        id="upload-modal-container"
        className="w-full max-w-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-150 dark:border-zinc-805">
          <div className="flex items-center gap-2">
            <Film className="w-5 h-5 text-red-600 dark:text-red-500" />
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Unggah Video</h2>
          </div>
          <button
            onClick={onClose}
            id="close-upload-modal-btn"
            className="p-1 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 scrollbar-none">
          {errorMsg && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 text-rose-600 dark:text-rose-400 rounded-2xl flex items-center gap-2.5 text-sm font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {uploadStatus === 'idle' ? (
            <div className="flex flex-col gap-6">
              {/* File Dropzone */}
              {!videoFile ? (
                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-3xl p-8 flex flex-col items-center justify-center gap-4 text-center cursor-pointer select-none transition-all ${
                    dragActive
                      ? 'border-red-500 bg-red-500/5'
                      : 'border-zinc-300 dark:border-zinc-700 hover:border-red-500 hover:bg-zinc-50 dark:hover:bg-zinc-800/50'
                  }`}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="video/*"
                    className="hidden"
                  />
                  <div className="p-4 bg-zinc-100 dark:bg-zinc-800 rounded-full text-zinc-500 dark:text-zinc-400 group-hover:scale-105 transition-transform">
                    <UploadCloud className="w-10 h-10 text-zinc-650 dark:text-zinc-400" />
                  </div>
                  <div>
                    <p className="text-base font-semibold text-zinc-800 dark:text-zinc-200">
                      Seret dan lepas file video untuk diunggah
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                      Mendukung MP4, WebM, MKV, AVI, dll.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-full font-medium text-sm transition-all"
                  >
                    Pilih File Video
                  </button>
                </div>
              ) : (
                /* Edit details Form */
                <form onSubmit={startUploadMock} className="flex flex-col gap-5">
                  <div className="p-3 bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800 rounded-2xl flex items-center gap-3">
                    <div className="p-2.5 bg-emerald-100 dark:bg-emerald-950/40 rounded-xl text-emerald-600 dark:text-emerald-400">
                      <Film className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-zinc-400 dark:text-zinc-500 truncate">File Terpilih</p>
                      <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 truncate">{videoFile.name}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setVideoFile(null);
                        setVideoUrl('');
                      }}
                      className="text-xs text-rose-500 font-semibold hover:underline cursor-pointer"
                    >
                      Ganti
                    </button>
                  </div>

                  {/* Title */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                      Judul Video (Wajib)
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Masukkan judul video Anda"
                      className="w-full px-4 py-2.5 border border-zinc-300 dark:border-zinc-700 rounded-2xl bg-zinc-50 dark:bg-zinc-850 text-zinc-900 dark:text-white text-sm focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500"
                      maxLength={100}
                      required
                    />
                  </div>

                  {/* Description */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                      Deskripsi Video
                    </label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Tulis detail informasi mengenai video Anda agar penonton lebih paham"
                      rows={3}
                      className="w-full px-4 py-2.5 border border-zinc-300 dark:border-zinc-700 rounded-2xl bg-zinc-50 dark:bg-zinc-850 text-zinc-900 dark:text-white text-sm focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500 resize-none"
                      maxLength={1000}
                    />
                  </div>

                  {/* Category Dropdown */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                      Kategori Video
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-4 py-2.5 border border-zinc-300 dark:border-zinc-700 rounded-2xl bg-zinc-50 dark:bg-zinc-850 text-zinc-900 dark:text-white text-sm focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500 cursor-pointer"
                    >
                      {CATEGORIES.filter(c => c !== "Semua").map((cat, idx) => (
                        <option key={idx} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  {/* Thumbnail Option Selector */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                      Latar Thumbnail Cover
                    </label>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-350 cursor-pointer">
                        <input
                          type="radio"
                          checked={thumbnailOption === 'preset'}
                          onChange={() => setThumbnailOption('preset')}
                          className="accent-red-600 cursor-pointer"
                        />
                        Gunakan Pilihan Gambar Rekomendasi
                      </label>
                      <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-350 cursor-pointer">
                        <input
                          type="radio"
                          checked={thumbnailOption === 'custom'}
                          onChange={() => setThumbnailOption('custom')}
                          className="accent-red-600 cursor-pointer"
                        />
                        Alamat URL Gambar Kustom
                      </label>
                    </div>

                    {thumbnailOption === 'preset' ? (
                      /* Preset Grid selector */
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mt-2">
                        {presetThumbnails.map((thumbnail, index) => (
                          <div
                            key={index}
                            onClick={() => setSelectedPresetIndex(index)}
                            className={`relative aspect-video rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                              selectedPresetIndex === index
                                ? 'border-red-600 ring-2 ring-red-500/30'
                                : 'border-transparent opacity-70 hover:opacity-100'
                            }`}
                          >
                            <img
                              src={thumbnail.url}
                              alt={thumbnail.name}
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute inset-x-0 bottom-0 py-0.5 px-1 bg-black/60 text-[8px] font-medium text-white truncate text-center">
                              {thumbnail.name}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      /* Custom input url path */
                      <input
                        type="url"
                        value={customThumbnailUrl}
                        onChange={(e) => setCustomThumbnailUrl(e.target.value)}
                        placeholder="Masukkan alamat URL foto pemandangan (contoh: https://images.unsplash.com/...)"
                        className="w-full px-4 py-2.5 border border-zinc-300 dark:border-zinc-700 rounded-2xl bg-zinc-50 dark:bg-zinc-850 text-zinc-900 dark:text-white text-sm focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500 mt-1"
                      />
                    )}
                  </div>

                  <hr className="border-t border-zinc-200 dark:border-zinc-800 my-1" />

                  {/* Submission */}
                  <div className="flex gap-3 justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setVideoFile(null);
                        setVideoUrl('');
                      }}
                      className="px-5 py-2.5 bg-zinc-105 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-full font-medium text-sm transition-all cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-full font-semibold text-sm shadow-md cursor-pointer flex items-center gap-1.5 active:scale-95 transition-all"
                    >
                      Mulai Kirim Video
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            /* Uploading display animation state */
            <div className="flex flex-col items-center justify-center py-10 text-center gap-6">
              <div className="relative">
                {uploadStatus === 'done' ? (
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="p-4 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-full shadow-lg"
                  >
                    <CheckCircle className="w-12 h-12" />
                  </motion.div>
                ) : (
                  <div className="relative w-24 h-24 flex items-center justify-center">
                    <Loader2 className="w-16 h-16 text-red-650 animate-spin shrink-0 absolute" />
                    <span className="text-sm font-extrabold text-zinc-800 dark:text-zinc-250 font-mono">
                      {uploadProgress}%
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-1.5 max-w-sm">
                <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                  {uploadStatus === 'progress' && "Mengunggah File Video..."}
                  {uploadStatus === 'processing' && "Memproses Resolusi HD..."}
                  {uploadStatus === 'done' && "Berhasil Diunggah!"}
                </h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  {uploadStatus === 'progress' && "Jangan tutup jendela ini selagi video Anda diunggah ke server lokal."}
                  {uploadStatus === 'processing' && "Mengoptimalkan berkas media serta menambahkan preset audio kompresi."}
                  {uploadStatus === 'done' && "Selamat! Karya visual Anda kini telah sukses dipublikasikan dan siap ditonton."}
                </p>
              </div>

              {uploadStatus !== 'done' && (
                <div className="w-full max-w-md bg-zinc-200 dark:bg-zinc-800 h-2 rounded-full overflow-hidden shadow-inner">
                  <div
                    className="h-full bg-red-600 transition-all duration-300 rounded-full"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
