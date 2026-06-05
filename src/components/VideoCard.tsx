import React from 'react';
import { Play, Eye, Calendar, Clock } from 'lucide-react';
import { Video } from '../types';
import { motion } from 'motion/react';

interface VideoCardProps {
  video: Video;
  onClick: () => void;
  key?: string;
}

export function formatViews(views: number): string {
  if (views >= 1000000) {
    const formatted = (views / 1000000).toFixed(1);
    return formatted.endsWith('.0') ? `${formatted.slice(0, -2)} jt` : `${formatted} jt`;
  }
  if (views >= 1000) {
    const formatted = (views / 1000).toFixed(0);
    return `${formatted} rb`;
  }
  return views.toString();
}

export default function VideoCard({ video, onClick }: VideoCardProps) {
  return (
    <motion.div
      onClick={onClick}
      id={`video-card-${video.id}`}
      className="flex flex-col gap-2.5 cursor-pointer group rounded-2xl overflow-hidden p-1.5 hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors"
      whileHover={{ y: -3 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      {/* Thumbnail + Duration badgfe */}
      <div className="relative aspect-video rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 shadow-sm border border-zinc-100 dark:border-zinc-800">
        <img
          src={video.thumbnailUrl}
          alt={video.title}
          id={`thumbnail-img-${video.id}`}
          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={(e) => {
            // Fallback UI if Unsplash fails to load
            e.currentTarget.src = "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=800&auto=format&fit=crop";
          }}
        />
        
        {/* Play indicator overlay */}
        <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
          <div className="p-3 bg-red-650/90 text-white rounded-full shadow-md scale-90 group-hover:scale-100 transition-transform">
            <Play className="w-5 h-5 fill-white" />
          </div>
        </div>

        {/* Duration badge */}
        <span 
          id={`duration-badge-${video.id}`}
          className="absolute bottom-2 right-2 px-1.5 py-0.5 text-[11px] font-semibold tracking-wider font-mono bg-black/80 text-white rounded-md flex items-center gap-0.5"
        >
          <Clock className="w-2.5 h-2.5" />
          {video.duration}
        </span>
      </div>

      {/* Info details */}
      <div className="flex gap-3 px-1">
        {/* Channel Avatar */}
        <div 
          id={`channel-avatar-cont-${video.id}`}
          className="w-9 h-9 rounded-full overflow-hidden shrink-0 border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800"
        >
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

        {/* Video Title, Channel, Views & Time */}
        <div className="flex flex-col gap-1 w-full min-w-0">
          <h3 
            id={`video-title-${video.id}`}
            className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 line-clamp-2 leading-snug group-hover:text-red-600 dark:group-hover:text-red-500 transition-colors"
          >
            {video.title}
          </h3>

          <div className="flex flex-col gap-0.5 text-xs text-zinc-500 dark:text-zinc-400 font-medium">
            <span 
              id={`channel-name-${video.id}`}
              className="hover:text-zinc-700 dark:hover:text-zinc-200 truncate"
            >
              {video.channelName}
            </span>
            
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="flex items-center gap-0.5">
                <Eye className="w-3 h-3 inline-block mr-0.5 text-zinc-400" />
                {formatViews(video.views)} kali ditonton
              </span>
              <span className="text-[10px] text-zinc-350 dark:text-zinc-650">•</span>
              <span className="flex items-center gap-0.5">
                <Calendar className="w-3 h-3 inline-block mr-0.5 text-zinc-400" />
                {video.uploadDate}
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
