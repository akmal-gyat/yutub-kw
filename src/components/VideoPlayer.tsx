import React, { useRef, useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Maximize } from 'lucide-react';

interface VideoPlayerProps {
  videoUrl: string;
  thumbnailUrl: string;
  autoplay?: boolean;
}

export default function VideoPlayer({ videoUrl, thumbnailUrl, autoplay = true }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Restart video playback when URL changes
  useEffect(() => {
    setIsLoaded(false);
    setIsPlaying(false);
    if (videoRef.current) {
      videoRef.current.load();
    }
  }, [videoUrl]);

  const handlePlayPause = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          // Autoplay block handler
          console.log("Autoplay was blocked by browser policies.");
        });
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
      setIsLoaded(true);
      if (autoplay) {
        videoRef.current.play()
          .then(() => setIsPlaying(true))
          .catch(() => {});
      }
    }
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
    }
  };

  const handleToggleMute = () => {
    if (!videoRef.current) return;
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    videoRef.current.muted = nextMute;
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextVol = parseFloat(e.target.value);
    setVolume(nextVol);
    setIsMuted(nextVol === 0);
    if (videoRef.current) {
      videoRef.current.volume = nextVol;
      videoRef.current.muted = nextVol === 0;
    }
  };

  const handleFullscreen = () => {
    if (videoRef.current) {
      if (videoRef.current.requestFullscreen) {
        videoRef.current.requestFullscreen();
      }
    }
  };

  // Listen to Spacebar for Play/Pause when the video container/input is focused
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Only trigger if writing is not active
      const activeEl = document.activeElement;
      const isInput = activeEl?.tagName === 'INPUT' || activeEl?.tagName === 'TEXTAREA';
      if (e.code === 'Space' && !isInput) {
        e.preventDefault();
        handlePlayPause();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPlaying]);

  const formatTime = (timeInSeconds: number) => {
    if (isNaN(timeInSeconds)) return "00:00";
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div 
      className="relative group aspect-video w-full rounded-2xl overflow-hidden bg-black shadow-lg border border-zinc-200 dark:border-zinc-800"
      id="custom-video-player-root"
    >
      {/* Native HTML5 Video Element */}
      <video
        ref={videoRef}
        src={videoUrl}
        poster={thumbnailUrl}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onClick={handlePlayPause}
        className="w-full h-full object-contain cursor-pointer"
        playsInline
      />

      {/* Custom Control Overlay Panel */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col gap-2 select-none">
        {/* Progress bar line slider */}
        <div className="flex items-center gap-3 w-full">
          <span className="text-xs font-semibold text-white font-mono shrink-0">
            {formatTime(currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.1}
            value={currentTime}
            onChange={handleProgressChange}
            className="w-full h-1.5 rounded-full bg-white/30 accent-red-600 hover:h-2 transition-all cursor-pointer"
          />
          <span className="text-xs font-semibold text-zinc-350 font-mono shrink-0">
            {formatTime(duration)}
          </span>
        </div>

        {/* Buttons Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Play/Pause Button */}
            <button
              onClick={handlePlayPause}
              id="player-play-pause-btn"
              className="p-1 text-white hover:text-red-500 transition-colors cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 fill-white hover:fill-red-500" />
              ) : (
                <Play className="w-5 h-5 fill-white hover:fill-red-550" />
              )}
            </button>

            {/* Reset/Restart */}
            <button
              onClick={() => {
                if (videoRef.current) {
                  videoRef.current.currentTime = 0;
                  videoRef.current.play().then(() => setIsPlaying(true));
                }
              }}
              id="player-restart-btn"
              className="p-1 text-white hover:text-red-500 transition-colors cursor-pointer"
              title="Putar Ulang"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* Volume Panel */}
            <div className="flex items-center gap-1.5 group/volume">
              <button
                onClick={handleToggleMute}
                id="player-mute-btn"
                className="p-1 text-white hover:text-red-500 transition-colors cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-16 h-1 rounded-full bg-white/20 accent-white group-hover/volume:w-20 cursor-pointer transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Keyboard tips info panel */}
            <span className="hidden sm:inline text-[10px] bg-white/10 text-zinc-300 px-2 py-0.5 rounded-md font-medium tracking-wide">
              Spasi untuk play/pause
            </span>

            {/* Expand Fullscreen */}
            <button
              onClick={handleFullscreen}
              id="player-fullscreen-btn"
              className="p-1 text-white hover:text-red-500 transition-colors cursor-pointer"
              title="Layar Penuh"
            >
              <Maximize className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
