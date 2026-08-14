import React, { useRef, useState } from 'react';
import { Play, Pause, Heart, ChevronLeft, ChevronRight, Plus, Check } from 'lucide-react';
import { Song, CustomPlaylist } from '../types';

interface SongRowProps {
  id: string;
  title: string;
  subtitle?: string;
  songs: Song[];
  currentPlayingSong: Song | null;
  isPlaying: boolean;
  onPlaySong: (song: Song) => void;
  onToggleLike: (songId: string) => void;
  likedSongIds: string[];
  customPlaylists: CustomPlaylist[];
  onAddSongToPlaylist: (playlistId: string, songId: string) => void;
}

export const SongRow: React.FC<SongRowProps> = ({
  id,
  title,
  subtitle,
  songs,
  currentPlayingSong,
  isPlaying,
  onPlaySong,
  onToggleLike,
  likedSongIds,
  customPlaylists,
  onAddSongToPlaylist,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeMenuSongId, setActiveMenuSongId] = useState<string | null>(null);

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -320 : 320;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  if (!songs || songs.length === 0) return null;

  return (
    <section id={id} className="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-20">
      {/* Section Header */}
      <div className="flex items-end justify-between mb-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            {title}
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              {songs.length} Tracks
            </span>
          </h2>
          {subtitle && <p className="text-sm text-zinc-400 mt-1">{subtitle}</p>}
        </div>

        {/* Scroll Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleScroll('left')}
            className="p-2 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors"
            aria-label="Scroll left"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => handleScroll('right')}
            className="p-2 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors"
            aria-label="Scroll right"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Horizontal Scroll Track */}
      <div
        ref={scrollRef}
        className="flex gap-5 overflow-x-auto scrollbar-none pb-4 pt-1 snap-x scroll-smooth"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {songs.map((song) => {
          const isCurrentSong = currentPlayingSong?.id === song.id;
          const isSongPlaying = isCurrentSong && isPlaying;
          const isLiked = likedSongIds.includes(song.id);

          return (
            <div
              key={song.id}
              className="relative shrink-0 w-44 sm:w-48 bg-zinc-900/60 hover:bg-zinc-800/80 border border-zinc-800/80 hover:border-zinc-700/80 rounded-2xl p-3.5 transition-all duration-300 group hover:-translate-y-1.5 hover:shadow-xl hover:shadow-emerald-950/20 snap-start"
            >
              {/* Cover Image Container */}
              <div className="relative aspect-square rounded-xl overflow-hidden mb-3 bg-zinc-800">
                <img
                  src={song.coverUrl}
                  alt={song.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />

                {/* Playing Sound Wave Overlay */}
                {isSongPlaying && (
                  <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center gap-1">
                    <span className="w-1.5 h-6 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-8 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-5 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                )}

                {/* Hover Play Button Overlay */}
                <button
                  onClick={() => onPlaySong(song)}
                  className={`absolute inset-0 flex items-center justify-center bg-black/40 transition-opacity ${
                    isSongPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                  }`}
                  aria-label={isSongPlaying ? 'Pause song' : 'Play song'}
                >
                  <div className="w-12 h-12 rounded-full bg-emerald-500 text-zinc-950 flex items-center justify-center shadow-lg transform group-hover:scale-105 transition-all">
                    {isSongPlaying ? (
                      <Pause className="w-6 h-6 fill-current" />
                    ) : (
                      <Play className="w-6 h-6 fill-current ml-1" />
                    )}
                  </div>
                </button>

                {/* Favorite Heart Badge */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleLike(song.id);
                  }}
                  className={`absolute top-2 right-2 p-1.5 rounded-full backdrop-blur-md transition-all ${
                    isLiked
                      ? 'bg-rose-500 text-white'
                      : 'bg-black/40 text-zinc-300 opacity-0 group-hover:opacity-100 hover:text-white hover:bg-black/60'
                  }`}
                  title={isLiked ? 'Unlike' : 'Like'}
                >
                  <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
                </button>

                {/* Language Tag */}
                <span className="absolute bottom-2 left-2 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-zinc-950/80 text-zinc-300 backdrop-blur-md">
                  {song.language}
                </span>
              </div>

              {/* Text Metadata */}
              <div className="flex flex-col gap-1">
                <div className="flex items-start justify-between gap-1">
                  <h3
                    onClick={() => onPlaySong(song)}
                    className={`font-semibold text-sm truncate cursor-pointer hover:underline ${
                      isCurrentSong ? 'text-emerald-400 font-bold' : 'text-white'
                    }`}
                  >
                    {song.title}
                  </h3>
                </div>

                <p className="text-xs text-zinc-400 truncate">{song.artist}</p>
                
                <div className="flex items-center justify-between text-[11px] text-zinc-500 mt-1">
                  <span className="truncate max-w-[100px]">{song.album}</span>
                  <span className="font-mono">{song.duration}</span>
                </div>
              </div>

              {/* Add to Custom Playlist button menu */}
              <div className="mt-2.5 pt-2 border-t border-zinc-800/60 flex items-center justify-between">
                <button
                  onClick={() => setActiveMenuSongId(activeMenuSongId === song.id ? null : song.id)}
                  className="w-full py-1 px-2 rounded-lg bg-zinc-800/60 hover:bg-zinc-800 text-[11px] text-zinc-300 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Plus className="w-3 h-3 text-emerald-400" />
                  <span>Add to Playlist</span>
                </button>

                {/* Playlist Picker Dropdown */}
                {activeMenuSongId === song.id && (
                  <div className="absolute left-2 right-2 bottom-12 bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl p-2 z-30 text-xs">
                    <div className="flex items-center justify-between border-b border-zinc-800 pb-1.5 mb-1.5">
                      <span className="font-semibold text-zinc-300 text-[10px] uppercase tracking-wider">
                        Select Playlist
                      </span>
                      <button
                        onClick={() => setActiveMenuSongId(null)}
                        className="text-zinc-500 hover:text-white"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="max-h-36 overflow-y-auto space-y-1">
                      {customPlaylists.map((pl) => {
                        const inPlaylist = pl.songIds.includes(song.id);
                        return (
                          <button
                            key={pl.id}
                            onClick={() => {
                              onAddSongToPlaylist(pl.id, song.id);
                              setActiveMenuSongId(null);
                            }}
                            className="w-full text-left px-2 py-1.5 rounded hover:bg-zinc-800 flex items-center justify-between gap-2 text-zinc-200"
                          >
                            <span className="truncate">{pl.coverEmoji} {pl.name}</span>
                            {inPlaylist ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            ) : (
                              <Plus className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
