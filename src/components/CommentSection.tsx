import React, { useState } from 'react';
import { ThumbsUp, Trash2, MessageSquareCode, SlidersHorizontal, User } from 'lucide-react';
import { VideoComment } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface CommentSectionProps {
  comments: VideoComment[];
  onAddComment: (commentText: string) => void;
  onDeleteComment: (commentId: string) => void;
  onLikeComment: (commentId: string) => void;
}

export default function CommentSection({
  comments,
  onAddComment,
  onDeleteComment,
  onLikeComment,
}: CommentSectionProps) {
  const [newCommentText, setNewCommentText] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [sortBy, setSortBy] = useState<'popular' | 'latest'>('popular');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;
    onAddComment(newCommentText.trim());
    setNewCommentText('');
    setIsFocused(false);
  };

  const handleCancel = () => {
    setNewCommentText('');
    setIsFocused(false);
  };

  // Sort logic
  const sortedComments = [...comments].sort((a, b) => {
    if (sortBy === 'latest') {
      // Demo sorting, newest first (since we push or unshift, we can sort by id or timestamp)
      return b.id.localeCompare(a.id);
    }
    // High likes first
    return b.likes - a.likes;
  });

  return (
    <div className="flex flex-col gap-6" id="comments-section-root">
      {/* Header Info */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <MessageSquareCode className="w-5 h-5 text-red-600 dark:text-red-500" />
          <h3 className="text-base font-bold text-zinc-900 dark:text-white font-sans">
            {comments.length} Komentar
          </h3>
        </div>

        {/* Sort Filter menu */}
        <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-550 dark:text-zinc-400">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Urutkan:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'popular' | 'latest')}
            className="bg-transparent text-zinc-800 dark:text-zinc-200 focus:outline-none cursor-pointer hover:text-red-550 transition-colors font-bold"
          >
            <option value="popular">Terpopuler</option>
            <option value="latest">Terbaru</option>
          </select>
        </div>
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="flex gap-3">
        {/* Active user Avatar */}
        <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 bg-blue-105 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-zinc-650 dark:text-zinc-355">
          <img
            src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop"
            alt="My Avatar"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>

        {/* Text Area Input */}
        <div className="flex-1 flex flex-col gap-2">
          <textarea
            value={newCommentText}
            onChange={(e) => setNewCommentText(e.target.value)}
            onFocus={() => setIsFocused(true)}
            placeholder="Tambahkan komentar publik..."
            rows={isFocused ? 2 : 1}
            id="comment-input-area"
            className="w-full py-2 bg-transparent border-b border-zinc-300 dark:border-zinc-750 focus:border-red-600 dark:focus:border-red-500 focus:outline-none text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-550 dark:placeholder-zinc-500 resize-none transition-colors duration-200"
          />

          <AnimatePresence>
            {isFocused && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex justify-end gap-2.5 overflow-hidden py-1"
              >
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-4 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-350 rounded-full text-xs font-semibold cursor-pointer transition-colors"
                >
                  Batalkan
                </button>
                <button
                  type="submit"
                  disabled={!newCommentText.trim()}
                  className={`px-5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    newCommentText.trim()
                      ? 'bg-red-650 text-white hover:bg-red-705 shadow-sm active:scale-95'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 cursor-not-allowed'
                  }`}
                >
                  Komentari
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </form>

      {/* Comment List items */}
      <div className="flex flex-col gap-5 mt-2">
        <AnimatePresence initial={false}>
          {sortedComments.length === 0 ? (
            <div className="text-center py-6 text-sm text-zinc-450 dark:text-zinc-550 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl flex flex-col items-center justify-center gap-1">
              <User className="w-6 h-6 text-zinc-350" />
              <span>Belum ada komentar untuk video ini.</span>
              <span className="text-xs">Jadilah yang pertama untuk menulis ulasan!</span>
            </div>
          ) : (
            sortedComments.map((comment) => (
              <motion.div
                key={comment.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex gap-3 group"
                id={`comment-item-${comment.id}`}
              >
                {/* Author Avatar */}
                <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/50 dark:border-zinc-700/50">
                  <img
                    src={comment.avatar}
                    alt={comment.author}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.src = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop";
                    }}
                  />
                </div>

                {/* Comment Body */}
                <div className="flex-1 flex flex-col gap-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                      {comment.author}
                    </span>
                    <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-medium">
                      {comment.timestamp}
                    </span>
                  </div>

                  <p className="text-sm text-zinc-750 dark:text-zinc-250 leading-relaxed break-words pr-2">
                    {comment.text}
                  </p>

                  <div className="flex items-center gap-4 mt-1">
                    {/* Like Comment */}
                    <button
                      type="button"
                      onClick={() => onLikeComment(comment.id)}
                      className={`flex items-center gap-1 text-xs cursor-pointer select-none transition-colors ${
                        comment.likedByUser
                          ? 'text-red-650 dark:text-red-500 font-semibold'
                          : 'text-zinc-450 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                      }`}
                      title="Sukai ulasan ini"
                    >
                      <ThumbsUp className={`w-3.5 h-3.5 ${comment.likedByUser ? 'fill-red-600 dark:fill-red-500' : ''}`} />
                      <span>{comment.likes}</span>
                    </button>

                    {/* Delete button (displays on hover for current user comments or anyway for demo ease) */}
                    {(comment.id.startsWith('cur_') || comment.author.includes('Anda')) && (
                      <button
                        type="button"
                        onClick={() => onDeleteComment(comment.id)}
                        className="text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors pointer-events-auto p-1 rounded-md opacity-0 group-hover:opacity-100 max-sm:opacity-100 cursor-pointer"
                        title="Hapus komentar"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
