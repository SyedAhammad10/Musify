import React, { useState } from 'react';
import { Play, Plus, Trash2, Heart, Music, ListMusic, ChevronRight, X, Clock } from 'lucide-react';
import { Song, CustomPlaylist } from '../types';

interface MyPlaylistsSectionProps {
  customPlaylists: CustomPlaylist[];
  allSongs: Song[];
  likedSongIds: string[];
  onPlayPlaylist: (songs: Song[]) => void;
  onPlaySong: (song: Song) => void;
  openCreateModal: () => void;
  onDeletePlaylist: (playlistId: string) => void;
  onRemoveSongFromPlaylist: (playlistId: string, songId: string) => void;
  currentPlayingSong: Song | null;
  isPlaying: boolean;
}

export const MyPlaylistsSection: React.FC<MyPlaylistsSectionProps> = ({
  customPlaylists,
  allSongs,
  likedSongIds,
  onPlayPlaylist,
  onPlaySong,
  openCreateModal,
  onDeletePlaylist,
  onRemoveSongFromPlaylist,
  currentPlayingSong,
  isPlaying,
}) => {
  const [activePlaylistModal, setActivePlaylistModal] = useState<CustomPlaylist | 'liked' | null>(null);

  // Generate Liked Songs playlist dynamically
  const likedSongs = allSongs.filter((song) => likedSongIds.includes(song.id));

  const getPlaylistSongs = (playlist: CustomPlaylist): Song[] => {
    return playlist.songIds
      .map((id) => allSongs.find((s) => s.id === id))
      .filter((s): s is Song => s !== undefined);
  };

  return (
    <section id="my-playlists" className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-20">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            My Playlists & Collections
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              {customPlaylists.length + 1} Saved
            </span>
          </h2>
          <p className="text-sm text-zinc-400 mt-1">
            Personalized playlists created by you and your favorite tracks
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all hover:scale-105 active:scale-95 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>New Custom Playlist</span>
        </button>
      </div>

      {/* Grid of Playlists */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {/* Built-in "Liked Songs" Card */}
        <div
          onClick={() => setActivePlaylistModal('liked')}
          className="group relative rounded-3xl bg-gradient-to-br from-rose-900/80 via-pink-950/60 to-zinc-950 border border-rose-500/30 hover:border-rose-500/60 p-6 flex flex-col justify-between cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-rose-950/40 min-h-[220px]"
        >
          <div className="flex items-start justify-between">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center text-white shadow-xl shadow-rose-500/30">
              <Heart className="w-7 h-7 fill-current" />
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (likedSongs.length > 0) onPlayPlaylist(likedSongs);
              }}
              disabled={likedSongs.length === 0}
              className="w-12 h-12 rounded-full bg-rose-500 hover:bg-rose-400 text-zinc-950 flex items-center justify-center shadow-lg transform opacity-0 group-hover:opacity-100 transition-all scale-95 group-hover:scale-100 disabled:opacity-30"
              title="Play Liked Songs"
            >
              <Play className="w-6 h-6 fill-current ml-0.5" />
            </button>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
              AUTO COLLECTION
            </span>
            <h3 className="text-xl font-bold text-white mt-2">Liked Songs</h3>
            <p className="text-xs text-rose-200/80 mt-1">
              {likedSongs.length} favorite tracks
            </p>
          </div>
        </div>

        {/* Custom Playlist Cards */}
        {customPlaylists.map((playlist) => {
          const songs = getPlaylistSongs(playlist);
          return (
            <div
              key={playlist.id}
              onClick={() => setActivePlaylistModal(playlist)}
              className="group relative rounded-3xl bg-zinc-900/80 hover:bg-zinc-800/90 border border-zinc-800 hover:border-zinc-700 p-6 flex flex-col justify-between cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-emerald-950/20 min-h-[220px]"
            >
              <div className="flex items-start justify-between">
                <div
                  className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${playlist.bgColor} flex items-center justify-center text-3xl shadow-xl border border-white/10`}
                >
                  {playlist.coverEmoji}
                </div>

                <div className="flex items-center gap-1">
                  {/* Delete Playlist Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Delete playlist "${playlist.name}"?`)) {
                        onDeletePlaylist(playlist.id);
                      }
                    }}
                    className="p-2 rounded-full text-zinc-500 hover:text-rose-400 hover:bg-zinc-800 transition-colors"
                    title="Delete playlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  {/* Play Playlist CTA */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (songs.length > 0) onPlayPlaylist(songs);
                    }}
                    disabled={songs.length === 0}
                    className="w-10 h-10 rounded-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-all scale-90 group-hover:scale-100 disabled:opacity-30"
                    title="Play Playlist"
                  >
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  </button>
                </div>
              </div>

              <div className="mt-4">
                <h3 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors truncate">
                  {playlist.name}
                </h3>
                <p className="text-xs text-zinc-400 line-clamp-2 mt-1">
                  {playlist.description}
                </p>
                <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500 mt-3 pt-2 border-t border-zinc-800">
                  <span>{songs.length} Tracks</span>
                  <span>{playlist.createdAt}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Playlist Details Modal */}
      {activePlaylistModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative w-full max-w-3xl bg-zinc-900 border border-zinc-800 rounded-3xl shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header Banner */}
            {activePlaylistModal === 'liked' ? (
              <div className="bg-gradient-to-r from-rose-900 via-pink-900 to-zinc-950 p-6 sm:p-8 relative">
                <button
                  onClick={() => setActivePlaylistModal(null)}
                  className="absolute top-4 right-4 p-2 rounded-full bg-black/40 text-zinc-300 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-5">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center text-white shadow-2xl">
                    <Heart className="w-10 h-10 fill-current" />
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-rose-300 bg-rose-500/20 px-2.5 py-0.5 rounded">
                      Automatic Collection
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-black text-white mt-1">
                      Liked Songs
                    </h3>
                    <p className="text-xs text-zinc-300 mt-1">
                      {likedSongs.length} songs saved to your favorites
                    </p>
                  </div>
                </div>

                {likedSongs.length > 0 && (
                  <button
                    onClick={() => {
                      onPlayPlaylist(likedSongs);
                      setActivePlaylistModal(null);
                    }}
                    className="mt-6 flex items-center gap-2 px-6 py-2.5 rounded-full bg-rose-500 hover:bg-rose-400 text-zinc-950 font-bold text-sm shadow-xl transition-transform hover:scale-105"
                  >
                    <Play className="w-4 h-4 fill-current" /> Play Liked Songs
                  </button>
                )}
              </div>
            ) : (
              <div
                className={`bg-gradient-to-r ${activePlaylistModal.bgColor} p-6 sm:p-8 relative`}
              >
                <button
                  onClick={() => setActivePlaylistModal(null)}
                  className="absolute top-4 right-4 p-2 rounded-full bg-black/40 text-zinc-300 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-5">
                  <div className="w-20 h-20 rounded-2xl bg-zinc-950/40 backdrop-blur-md flex items-center justify-center text-4xl shadow-2xl border border-white/10">
                    {activePlaylistModal.coverEmoji}
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-300 bg-emerald-500/20 px-2.5 py-0.5 rounded">
                      Custom Playlist
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-black text-white mt-1">
                      {activePlaylistModal.name}
                    </h3>
                    <p className="text-xs text-zinc-200/90 mt-1">
                      {activePlaylistModal.description}
                    </p>
                  </div>
                </div>

                {getPlaylistSongs(activePlaylistModal).length > 0 && (
                  <button
                    onClick={() => {
                      onPlayPlaylist(getPlaylistSongs(activePlaylistModal));
                      setActivePlaylistModal(null);
                    }}
                    className="mt-6 flex items-center gap-2 px-6 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm shadow-xl transition-transform hover:scale-105"
                  >
                    <Play className="w-4 h-4 fill-current" /> Play All Tracks
                  </button>
                )}
              </div>
            )}

            {/* Song Table inside Modal */}
            <div className="p-6 max-h-[50vh] overflow-y-auto">
              {activePlaylistModal === 'liked' ? (
                likedSongs.length === 0 ? (
                  <div className="text-center py-12 text-zinc-500">
                    <Heart className="w-12 h-12 mx-auto mb-2 text-zinc-700" />
                    <p>No liked songs yet. Click the heart icon on any song to save it here!</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {likedSongs.map((song, idx) => (
                      <div
                        key={song.id}
                        onClick={() => {
                          onPlaySong(song);
                          setActivePlaylistModal(null);
                        }}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 hover:bg-zinc-800/80 cursor-pointer transition-colors group"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-mono text-zinc-500 w-5 text-center">
                            {idx + 1}
                          </span>
                          <img
                            src={song.coverUrl}
                            alt={song.title}
                            className="w-10 h-10 rounded-lg object-cover"
                          />
                          <div>
                            <p className="text-sm font-semibold text-white group-hover:text-emerald-400">
                              {song.title}
                            </p>
                            <p className="text-xs text-zinc-400">{song.artist}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <span className="text-xs font-mono text-zinc-500">{song.duration}</span>
                          <Play className="w-4 h-4 fill-current text-emerald-400 opacity-0 group-hover:opacity-100" />
                        </div>
                      </div>
                    ))}
                  </div>
                )
              ) : getPlaylistSongs(activePlaylistModal).length === 0 ? (
                <div className="text-center py-12 text-zinc-500">
                  <ListMusic className="w-12 h-12 mx-auto mb-2 text-zinc-700" />
                  <p>This custom playlist is empty.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {getPlaylistSongs(activePlaylistModal).map((song, idx) => (
                    <div
                      key={song.id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 hover:bg-zinc-800/80 transition-colors group"
                    >
                      <div
                        onClick={() => {
                          onPlaySong(song);
                          setActivePlaylistModal(null);
                        }}
                        className="flex items-center gap-3 flex-1 cursor-pointer"
                      >
                        <span className="text-xs font-mono text-zinc-500 w-5 text-center">
                          {idx + 1}
                        </span>
                        <img
                          src={song.coverUrl}
                          alt={song.title}
                          className="w-10 h-10 rounded-lg object-cover"
                        />
                        <div>
                          <p className="text-sm font-semibold text-white group-hover:text-emerald-400">
                            {song.title}
                          </p>
                          <p className="text-xs text-zinc-400">{song.artist}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono text-zinc-500">{song.duration}</span>
                        <button
                          onClick={() => onRemoveSongFromPlaylist(activePlaylistModal.id, song.id)}
                          className="p-1.5 rounded bg-zinc-900 text-zinc-500 hover:text-rose-400 hover:bg-zinc-800"
                          title="Remove from playlist"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
