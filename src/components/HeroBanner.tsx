import React, { useState, useEffect } from 'react';
import { Play, Pause, ChevronLeft, ChevronRight, Heart, Sparkles, Music2, Share2 } from 'lucide-react';
import { Song } from '../types';

interface HeroBannerProps {
  featuredSongs: Song[];
  currentPlayingSong: Song | null;
  isPlaying: boolean;
  onPlaySong: (song: Song) => void;
  onToggleLike: (songId: string) => void;
  likedSongIds: string[];
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  featuredSongs,
  currentPlayingSong,
  isPlaying,
  onPlaySong,
  onToggleLike,
  likedSongIds,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto-advance hero carousel every 8 seconds
  useEffect(() => {
    if (featuredSongs.length === 0) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % featuredSongs.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [featuredSongs.length]);

  if (!featuredSongs || featuredSongs.length === 0) return null;

  const activeSong = featuredSongs[currentIndex];
  const isCurrentActivePlaying = currentPlayingSong?.id === activeSong.id && isPlaying;
  const isLiked = likedSongIds.includes(activeSong.id);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + featuredSongs.length) % featuredSongs.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % featuredSongs.length);
  };

  return (
    <section id="hero" className="relative w-full py-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-zinc-900 via-zinc-900/90 to-zinc-950 border border-zinc-800 shadow-2xl p-6 sm:p-10 lg:p-12 min-h-[360px] sm:min-h-[420px] flex flex-col justify-between group">
        {/* Dynamic ambient backdrop blur */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20 blur-3xl scale-125 transition-all duration-1000 pointer-events-none"
          style={{ backgroundImage: `url(${activeSong.coverUrl})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-transparent pointer-events-none" />

        {/* Top Tag & Carousel Dots */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span>FEATURED SPOTLIGHT</span>
          </div>

          <div className="flex items-center gap-1.5 bg-zinc-950/40 p-1.5 rounded-full backdrop-blur-md border border-zinc-800">
            {featuredSongs.map((song, idx) => (
              <button
                key={song.id}
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === currentIndex ? 'w-8 bg-emerald-400' : 'w-2 bg-zinc-700 hover:bg-zinc-500'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Main Content Showcase */}
        <div className="relative z-10 my-6 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          {/* Cover Artwork Card */}
          <div className="md:col-span-5 lg:col-span-4 flex justify-center">
            <div className="relative group/cover cursor-pointer" onClick={() => onPlaySong(activeSong)}>
              <img
                src={activeSong.coverUrl}
                alt={activeSong.title}
                className="w-56 h-56 sm:w-64 sm:h-64 rounded-2xl object-cover shadow-2xl shadow-emerald-950/50 border border-zinc-700/50 group-hover/cover:scale-105 transition-all duration-500"
              />
              <div className="absolute inset-0 rounded-2xl bg-black/40 opacity-0 group-hover/cover:opacity-100 flex items-center justify-center transition-all">
                <div className="w-16 h-16 rounded-full bg-emerald-500 text-zinc-950 flex items-center justify-center shadow-xl scale-90 group-hover/cover:scale-100 transition-all">
                  {isCurrentActivePlaying ? (
                    <Pause className="w-8 h-8 fill-current" />
                  ) : (
                    <Play className="w-8 h-8 fill-current ml-1" />
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Metadata & Actions */}
          <div className="md:col-span-7 lg:col-span-8 flex flex-col justify-center text-left">
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-md bg-zinc-800 text-zinc-300 text-xs font-medium uppercase tracking-wider">
                {activeSong.language}
              </span>
              <span className="text-zinc-400 text-xs">• {activeSong.album}</span>
              <span className="text-zinc-500 text-xs">• {activeSong.releaseYear}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-3 leading-tight drop-shadow-md">
              {activeSong.title}
            </h1>

            <p className="text-base sm:text-lg font-medium text-emerald-400/90 mb-6 flex items-center gap-2">
              <Music2 className="w-5 h-5 shrink-0" />
              <span>{activeSong.artist}</span>
            </p>

            <div className="flex flex-wrap items-center gap-4">
              {/* Play / Pause Primary CTA */}
              <button
                onClick={() => onPlaySong(activeSong)}
                className="flex items-center gap-3 px-8 py-3.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-base shadow-xl shadow-emerald-500/25 hover:shadow-emerald-500/40 hover:scale-105 active:scale-95 transition-all"
              >
                {isCurrentActivePlaying ? (
                  <>
                    <Pause className="w-5 h-5 fill-current" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5 fill-current" />
                    <span>Play Now</span>
                  </>
                )}
              </button>

              {/* Like Button */}
              <button
                onClick={() => onToggleLike(activeSong.id)}
                className={`p-3.5 rounded-full border transition-all ${
                  isLiked
                    ? 'bg-rose-500/20 border-rose-500/50 text-rose-400'
                    : 'bg-zinc-800/80 border-zinc-700/80 text-zinc-300 hover:text-white hover:border-zinc-500'
                }`}
                title={isLiked ? 'Remove from favorites' : 'Add to favorites'}
              >
                <Heart className={`w-5 h-5 ${isLiked ? 'fill-current text-rose-500' : ''}`} />
              </button>

              <span className="text-xs font-mono text-zinc-400 ml-auto hidden sm:inline">
                Duration: {activeSong.duration}
              </span>
            </div>
          </div>
        </div>

        {/* Carousel Navigation Arrows */}
        <div className="relative z-10 flex items-center justify-between pt-2 border-t border-zinc-800/60">
          <p className="text-xs text-zinc-500 font-medium">
            Handpicked Trending Release #{currentIndex + 1} of {featuredSongs.length}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrev}
              className="p-2 rounded-full bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 hover:text-white border border-zinc-700 transition-all"
              title="Previous Spotlight"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={handleNext}
              className="p-2 rounded-full bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 hover:text-white border border-zinc-700 transition-all"
              title="Next Spotlight"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
