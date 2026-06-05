import React, { useState } from 'react';
import { ThumbsUp, ThumbsDown, Share2, Download, ArrowLeft, Heart, Check } from 'lucide-react';
import { Video, VideoComment } from '../types';
import VideoPlayer from './VideoPlayer';
import CommentSection from './CommentSection';
import { formatViews } from './VideoCard';
import { motion, AnimatePresence } from 'motion/react';

interface VideoDetailProps {
  video: Video;
  relatedVideos: Video[];
  onBack: () => void;
  onVideoClick: (vid: Video) => void;
  onSubscribeToggle: (videoId: string) => void;
  onLikeToggle: (videoId: string, action: 'like' | 'dislike') => void;
  // Comment props
  onAddComment: (videoId: string, text: string) => void;
  onDeleteComment: (videoId: string, commentId: string) => void;
  onLikeComment: (videoId: string, commentId: string) => void;
}

export default function VideoDetail({
  video,
  relatedVideos,
  onBack,
  onVideoClick,
  onSubscribeToggle,
  onLikeToggle,
  onAddComment,
  onDeleteComment,
  onLikeComment,
}: VideoDetailProps) {
  const [descExpanded, setDescExpanded] = useState(false);
  const [showShareToast, setShowShareToast] = useState(false);

  const handleShareClick = () => {
    // Generate simulated URL share link
    const simulatedLink = `${window.location.origin}/watch?v=${video.id}`;
    navigator.clipboard.writeText(simulatedLink)
      .then(() => {
        setShowShareToast(true);
        setTimeout(() => setShowShareToast(false), 3000);
      })
      .catch(() => {
        // Fallback
        alert(`Tautan Tersalin: ${simulatedLink}`);
      });
  };

  const handleAddCommentLocal = (text: string) => {
    onAddComment(video.id, text);
  };

  const handleDeleteCommentLocal = (commentId: string) => {
    onDeleteComment(video.id, commentId);
  };

  const handleLikeCommentLocal = (commentId: string) => {
    onLikeComment(video.id, commentId);
  };

  return (
    <div id="video-detail-view-container" className="flex flex-col gap-6 w-full max-w-7xl mx-auto px-4 py-3 select-none pb-12">
      {/* Back Button Link */}
      <div>
        <button
          onClick={onBack}
          id="back-to-feed-btn"
          className="flex items-center gap-2 px-4 py-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-sm font-semibold rounded-full text-zinc-700 dark:text-zinc-250 transition-colors cursor-pointer w-fit"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Beranda</span>
        </button>
      </div>

      {/* Share Toast Banner Notification */}
      <AnimatePresence>
        {showShareToast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-18 right-6 z-50 bg-zinc-900 dark:bg-white text-white dark:text-black font-semibold text-xs py-3 px-5 rounded-2xl shadow-xl flex items-center gap-2 border border-zinc-750 dark:border-zinc-200"
          >
            <Check className="w-4 h-4 text-emerald-500" />
            <span>Tautan video berhasil disalin ke papan klip!</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Grid View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left column: Video Play area, comments, details */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <VideoPlayer videoUrl={video.videoUrl} thumbnailUrl={video.thumbnailUrl} />

          {/* Video Title */}
          <h1 className="text-lg sm:text-2xl font-extrabold text-zinc-900 dark:text-white leading-tight font-sans mt-1">
            {video.title}
          </h1>

          {/* Meta bar and Interaction details */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 py-2 border-b border-zinc-200 dark:border-zinc-800/80 pb-4">
            {/* Publisher info card */}
            <div className="flex items-center gap-3">
              {/* Avatar image cover */}
              <div className="w-11 h-11 rounded-full overflow-hidden shrink-0 border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800">
                <img
                  src={video.channelAvatar}
                  alt={video.channelName}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.src = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop";
                  }}
                />
              </div>

              {/* Names and Subscribers counter */}
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-extrabold text-zinc-900 dark:text-white leading-none truncate">
                  {video.channelName}
                </span>
                <span className="text-xs text-zinc-450 dark:text-zinc-500 font-medium">
                  {video.subscriberCount} subscriber
                </span>
              </div>

              {/* Subcribe buttons */}
              <button
                type="button"
                onClick={() => onSubscribeToggle(video.id)}
                id="subscribe-toggle-main-btn"
                className={`ml-3 px-5 py-2 rounded-full text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                  video.isSubscribed
                    ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-750 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                    : 'bg-red-600 hover:bg-red-700 text-white shadow-sm'
                }`}
              >
                {video.isSubscribed ? 'Disubscribe' : 'Subscribe'}
              </button>
            </div>

            {/* Engagement Controls: Likes, Dislikes, Share & download copy */}
            <div className="flex items-center gap-2.5 flex-wrap">
              {/* Likes / Dislikes pill */}
              <div className="flex items-center bg-zinc-100 dark:bg-zinc-800 rounded-full h-9 p-0.5 border border-zinc-150 dark:border-zinc-700 text-zinc-750 dark:text-zinc-250 font-semibold text-xs sm:text-sm shadow-xs">
                {/* Like Button */}
                <button
                  onClick={() => onLikeToggle(video.id, 'like')}
                  id="video-like-action-btn"
                  className={`flex items-center gap-1.5 px-4 h-full rounded-l-full hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors cursor-pointer ${
                    video.likedByUser === 'like' ? 'text-red-600 dark:text-red-500' : ''
                  }`}
                  title="Suka video ini"
                >
                  <ThumbsUp className={`w-4 h-4 ${video.likedByUser === 'like' ? 'fill-red-650' : ''}`} />
                  <span>{formatViews(video.likedByUser === 'like' ? video.likes + 1 : video.likes)}</span>
                </button>

                {/* Divider Line */}
                <span className="h-4 w-[1px] bg-zinc-300 dark:bg-zinc-600"></span>

                {/* Dislike Button */}
                <button
                  onClick={() => onLikeToggle(video.id, 'dislike')}
                  id="video-dislike-action-btn"
                  className={`flex items-center gap-1.5 px-4 h-full rounded-r-full hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors cursor-pointer ${
                    video.likedByUser === 'dislike' ? 'text-zinc-950 dark:text-white' : ''
                  }`}
                  title="Tidak suka video ini"
                >
                  <ThumbsDown className={`w-4 h-4 ${video.likedByUser === 'dislike' ? 'fill-zinc-900 dark:fill-white' : ''}`} />
                </button>
              </div>

              {/* Share button */}
              <button
                onClick={handleShareClick}
                id="video-share-action-btn"
                className="flex items-center gap-1.5 px-4 h-9 bg-zinc-105 dark:bg-zinc-800 border border-zinc-150 dark:border-zinc-700 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-750 dark:text-zinc-200 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                title="Bagikan Tautan Video"
              >
                <Share2 className="w-4 h-4" />
                <span>Bagikan</span>
              </button>

              {/* Download simulated video button */}
              <a
                href={video.videoUrl}
                download={video.title}
                target="_blank"
                rel="noreferrer"
                id="video-download-btn"
                className="flex items-center gap-1.5 px-4 h-9 bg-zinc-105 dark:bg-zinc-800 border border-zinc-150 dark:border-zinc-700 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-750 dark:text-zinc-200 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                title="Unduh File Video"
              >
                <Download className="w-4 h-4" />
                <span>Unduh</span>
              </a>
            </div>
          </div>

          {/* Description Infobox Card */}
          <div 
            id="video-description-box"
            onClick={() => setDescExpanded(!descExpanded)}
            className="p-4 bg-zinc-100 dark:bg-zinc-800/60 hover:bg-zinc-150 dark:hover:bg-zinc-850/80 rounded-2xl cursor-pointer select-none transition-colors duration-150 flex flex-col gap-1.5 font-sans mt-1"
          >
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-200">
              <span>{formatViews(video.views)} kali ditonton</span>
              <span className="text-zinc-400">•</span>
              <span>{video.uploadDate}</span>
              <span className="text-zinc-400">•</span>
              <span className="text-red-650 dark:text-red-500 font-mono text-xs font-semibold">{video.category}</span>
            </div>

            <p className={`text-xs sm:text-sm text-zinc-750 dark:text-zinc-300 leading-relaxed font-normal whitespace-pre-wrap ${
              descExpanded ? '' : 'line-clamp-2'
            }`}>
              {video.description}
            </p>

            <button
              onClick={(e) => {
                e.stopPropagation();
                setDescExpanded(!descExpanded);
              }}
              className="text-xs sm:text-sm font-bold text-zinc-800 dark:text-zinc-100 mt-1 hover:underline w-fit cursor-pointer align-left"
            >
              {descExpanded ? 'Lebih sedikit' : 'Lebih banyak'}
            </button>
          </div>

          <hr className="border-t border-zinc-200 dark:border-zinc-800 my-2" />

          {/* Comment System Integration */}
          <CommentSection
            comments={video.comments}
            onAddComment={handleAddCommentLocal}
            onDeleteComment={handleDeleteCommentLocal}
            onLikeComment={handleLikeCommentLocal}
          />
        </div>

        {/* Right column: Related Videos Recommendations stack */}
        <div id="recommended-related-sidebar" className="flex flex-col gap-4 select-none lg:border-l lg:border-zinc-200 lg:dark:border-zinc-800/60 lg:pl-5">
          <h2 className="text-base font-bold text-zinc-900 dark:text-white font-sans px-1 flex items-center gap-1.5">
            <Heart className="w-4 h-4 text-red-500 fill-red-500 animate-pulse shrink-0" />
            <span>Rekomendasi Terkait</span>
          </h2>

          <div className="flex flex-col gap-3">
            {relatedVideos.map((recVideo) => (
              <div
                key={recVideo.id}
                onClick={() => onVideoClick(recVideo)}
                id={`rec-item-${recVideo.id}`}
                className="flex gap-2.5 cursor-pointer group hover:bg-zinc-50 dark:hover:bg-zinc-800/40 p-1.5 rounded-xl transition-colors w-full"
              >
                {/* Thumbnail image */}
                <div className="relative aspect-video w-32 sm:w-36 rounded-lg overflow-hidden shrink-0 bg-zinc-100 dark:bg-zinc-800 border border-zinc-150 dark:border-zinc-800 shadow-xs">
                  <img
                    src={recVideo.thumbnailUrl}
                    alt={recVideo.title}
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-200"
                    referrerPolicy="no-referrer"
                  />
                  <span className="absolute bottom-1 right-1 px-1 bg-black/80 text-[9px] font-semibold text-white rounded font-mono">
                    {recVideo.duration}
                  </span>
                </div>

                {/* Details layout */}
                <div className="flex flex-col justify-start min-w-0 flex-1">
                  <h4 className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-50 leading-snug line-clamp-2 select-none group-hover:text-red-650 dark:group-hover:text-red-500 transition-colors">
                    {recVideo.title}
                  </h4>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 truncate font-medium">
                    {recVideo.channelName}
                  </p>
                  <p className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-0.5 font-medium truncate">
                    {formatViews(recVideo.views)} ditonton • {recVideo.uploadDate}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
