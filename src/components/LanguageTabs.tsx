import React, { useState } from 'react';
import { Play, Pause, Heart, Clock, Music, Plus, Check } from 'lucide-react';
import { Song, Language, CustomPlaylist } from '../types';

interface LanguageTabsProps {
  allSongs: Song[];
  currentPlayingSong: Song | null;
  isPlaying: boolean;
  onPlaySong: (song: Song) => void;
  onPlayPlaylist: (songs: Song[]) => void;
  onToggleLike: (songId: string) => void;
  likedSongIds: string[];
  customPlaylists: CustomPlaylist[];
  onAddSongToPlaylist: (playlistId: string, songId: string) => void;
}

export const LanguageTabs: React.FC<LanguageTabsProps> = ({
  allSongs,
  currentPlayingSong,
  isPlaying,
  onPlaySong,
  onPlayPlaylist,
  onToggleLike,
  likedSongIds,
  customPlaylists,
  onAddSongToPlaylist,
}) => {
  const [activeTab, setActiveTab] = useState<Language>('Hindi');
  const [activeMenuSongId, setActiveMenuSongId] = useState<string | null>(null);

  const tabSongs = allSongs.filter((song) => song.language === activeTab);

  const tabDescriptions: Record<Language, { title: string; subtitle: string; emoji: string }> = {
    Hindi: {
      title: 'Bollywood Sensations & Film Melodies',
      subtitle: 'Featuring Arijit Singh, A.R. Rahman, Jubin Nautiyal & chart-busting Hindi movie soundtracks.',
      emoji: '🎬',
    },
    Telugu: {
      title: 'Tollywood Mass Beats & Soulful Rhythms',
      subtitle: 'Oscar-winner Naatu Naatu, Sid Sriram blockbusters & energetic Telugu grooves.',
      emoji: '⚡',
    },
    English: {
      title: 'Global Pop, Retro & Chart Toppers',
      subtitle: 'The Weeknd, Ed Sheeran, Adele, Harry Styles & international streaming hits.',
      emoji: '🌐',
    },
  };

  return (
    <section id="playlists-tab" className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-20">
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-3xl p-6 sm:p-8 backdrop-blur-md shadow-2xl">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-zinc-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-2xl">{tabDescriptions[activeTab].emoji}</span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Language Playlists
              </h2>
            </div>
            <p className="text-sm text-zinc-400">
              {tabDescriptions[activeTab].subtitle}
            </p>
          </div>

          {/* Language Tabs */}
          <div className="flex items-center bg-zinc-950/80 p-1.5 rounded-2xl border border-zinc-800/80 self-start md:self-auto">
            {(['Hindi', 'Telugu', 'English'] as Language[]).map((lang) => (
              <button
                key={lang}
                onClick={() => setActiveTab(lang)}
                className={`px-5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 ${
                  activeTab === lang
                    ? 'bg-emerald-500 text-zinc-950 shadow-lg shadow-emerald-500/20'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        {/* Action Header Banner */}
        <div className="flex items-center justify-between py-4 my-2">
          <div className="flex items-center gap-3">
            <button
              onClick={() => onPlayPlaylist(tabSongs)}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all hover:scale-105 active:scale-95"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Play All ({tabSongs.length})</span>
            </button>
            <span className="text-xs text-zinc-500 font-mono">
              Curated {activeTab} Collection
            </span>
          </div>
        </div>

        {/* Tracklist Table Layout */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-xs uppercase tracking-wider text-zinc-500 border-b border-zinc-800/80 pb-3">
                <th className="py-3 px-3 w-12 text-center">#</th>
                <th className="py-3 px-3">Title & Album</th>
                <th className="py-3 px-3 hidden sm:table-cell">Artist</th>
                <th className="py-3 px-3 hidden md:table-cell">Album</th>
                <th className="py-3 px-3 text-right pr-4">
                  <Clock className="w-4 h-4 inline-block" />
                </th>
                <th className="py-3 px-3 w-20 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/40 text-sm">
              {tabSongs.map((song, index) => {
                const isCurrentSong = currentPlayingSong?.id === song.id;
                const isSongPlaying = isCurrentSong && isPlaying;
                const isLiked = likedSongIds.includes(song.id);

                return (
                  <tr
                    key={song.id}
                    className={`group hover:bg-zinc-800/50 transition-colors rounded-xl ${
                      isCurrentSong ? 'bg-emerald-500/10' : ''
                    }`}
                  >
                    {/* Index or Play trigger */}
                    <td className="py-3 px-3 text-center font-mono text-zinc-500 group-hover:text-white">
                      <button
                        onClick={() => onPlaySong(song)}
                        className="w-8 h-8 rounded-full flex items-center justify-center transition-all mx-auto"
                      >
                        {isSongPlaying ? (
                          <div className="flex items-center gap-0.5">
                            <span className="w-1 h-3 bg-emerald-400 rounded-full animate-pulse" />
                            <span className="w-1 h-4 bg-emerald-400 rounded-full animate-pulse delay-75" />
                            <span className="w-1 h-2 bg-emerald-400 rounded-full animate-pulse delay-150" />
                          </div>
                        ) : (
                          <>
                            <span className="group-hover:hidden">{index + 1}</span>
                            <Play className="w-4 h-4 fill-current text-emerald-400 hidden group-hover:block ml-0.5" />
                          </>
                        )}
                      </button>
                    </td>

                    {/* Cover, Title & Artist */}
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={song.coverUrl}
                          alt={song.title}
                          className="w-11 h-11 rounded-lg object-cover shadow border border-zinc-800"
                        />
                        <div>
                          <p
                            onClick={() => onPlaySong(song)}
                            className={`font-semibold cursor-pointer hover:underline ${
                              isCurrentSong ? 'text-emerald-400 font-bold' : 'text-white'
                            }`}
                          >
                            {song.title}
                          </p>
                          <p className="text-xs text-zinc-400 sm:hidden">{song.artist}</p>
                        </div>
                      </div>
                    </td>

                    {/* Artist */}
                    <td className="py-3 px-3 hidden sm:table-cell text-zinc-300 font-medium">
                      {song.artist}
                    </td>

                    {/* Album */}
                    <td className="py-3 px-3 hidden md:table-cell text-zinc-400">
                      {song.album}
                    </td>

                    {/* Duration */}
                    <td className="py-3 px-3 text-right font-mono text-xs text-zinc-400 pr-4">
                      {song.duration}
                    </td>

                    {/* Action buttons */}
                    <td className="py-3 px-3 relative">
                      <div className="flex items-center justify-center gap-2">
                        {/* Like toggle */}
                        <button
                          onClick={() => onToggleLike(song.id)}
                          className={`p-1.5 rounded-full transition-all ${
                            isLiked
                              ? 'text-rose-500'
                              : 'text-zinc-500 hover:text-white'
                          }`}
                          title={isLiked ? 'Liked' : 'Like'}
                        >
                          <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                        </button>

                        {/* Add to custom playlist */}
                        <button
                          onClick={() => setActiveMenuSongId(activeMenuSongId === song.id ? null : song.id)}
                          className="p-1.5 rounded-full text-zinc-500 hover:text-emerald-400 transition-colors"
                          title="Add to Playlist"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Dropdown Menu for Custom Playlists */}
                      {activeMenuSongId === song.id && (
                        <div className="absolute right-0 top-10 w-48 bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl p-2 z-30 text-xs">
                          <div className="flex items-center justify-between border-b border-zinc-800 pb-1.5 mb-1.5">
                            <span className="font-semibold text-zinc-300 text-[10px] uppercase">
                              Add to Playlist
                            </span>
                            <button
                              onClick={() => setActiveMenuSongId(null)}
                              className="text-zinc-500 hover:text-white"
                            >
                              ✕
                            </button>
                          </div>
                          <div className="max-h-32 overflow-y-auto space-y-1">
                            {customPlaylists.map((pl) => {
                              const inPl = pl.songIds.includes(song.id);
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
                                  {inPl ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  ) : (
                                    <Plus className="w-3.5 h-3.5 text-zinc-500" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
