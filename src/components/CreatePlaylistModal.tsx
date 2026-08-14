import React, { useState } from 'react';
import { X, Music2, Check, Search, Sparkles, FolderPlus } from 'lucide-react';
import { Song, CustomPlaylist } from '../types';

interface CreatePlaylistModalProps {
  isOpen: boolean;
  onClose: () => void;
  allSongs: Song[];
  onCreatePlaylist: (newPlaylist: CustomPlaylist) => void;
}

const COLOR_GRADIENTS = [
  { id: 'emerald', label: 'Emerald Deep', class: 'from-emerald-600 via-teal-800 to-slate-900' },
  { id: 'purple', label: 'Royal Violet', class: 'from-purple-600 via-indigo-800 to-slate-950' },
  { id: 'amber', label: 'Amber Flame', class: 'from-amber-600 via-orange-800 to-zinc-950' },
  { id: 'rose', label: 'Sunset Rose', class: 'from-rose-600 via-pink-800 to-zinc-950' },
  { id: 'cyan', label: 'Ocean Cyan', class: 'from-cyan-600 via-blue-800 to-slate-950' },
  { id: 'dark', label: 'Midnight Onyx', class: 'from-zinc-700 via-zinc-900 to-black' },
];

const EMOJI_OPTIONS = ['🎵', '🎧', '🔥', '💫', '🌙', '💃', '⚡', '🎸', '🍿', '🚀', '❤️', '🌊'];

export const CreatePlaylistModal: React.FC<CreatePlaylistModalProps> = ({
  isOpen,
  onClose,
  allSongs,
  onCreatePlaylist,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedGradient, setSelectedGradient] = useState(COLOR_GRADIENTS[0].class);
  const [selectedEmoji, setSelectedEmoji] = useState('🎵');
  const [selectedSongIds, setSelectedSongIds] = useState<string[]>([]);
  const [songFilter, setSongFilter] = useState('');

  if (!isOpen) return null;

  const handleToggleSong = (songId: string) => {
    setSelectedSongIds((prev) =>
      prev.includes(songId) ? prev.filter((id) => id !== songId) : [...prev, songId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newPlaylist: CustomPlaylist = {
      id: `custom-pl-${Date.now()}`,
      name: name.trim(),
      description: description.trim() || 'Custom curated mix created on Musify.',
      coverEmoji: selectedEmoji,
      bgColor: selectedGradient,
      songIds: selectedSongIds,
      createdAt: new Date().toISOString().split('T')[0],
    };

    onCreatePlaylist(newPlaylist);
    // Reset form
    setName('');
    setDescription('');
    setSelectedSongIds([]);
    onClose();
  };

  const filteredSongs = allSongs.filter(
    (s) =>
      s.title.toLowerCase().includes(songFilter.toLowerCase()) ||
      s.artist.toLowerCase().includes(songFilter.toLowerCase()) ||
      s.language.toLowerCase().includes(songFilter.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-3xl shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-800 bg-zinc-950/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <FolderPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Create Custom Playlist</h3>
              <p className="text-xs text-zinc-400">Design your personalized soundtrack</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Card Preview */}
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-zinc-950 border border-zinc-800">
            <div
              className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${selectedGradient} flex items-center justify-center text-3xl shadow-xl shrink-0`}
            >
              {selectedEmoji}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-white text-lg truncate">
                {name || 'Playlist Title'}
              </h4>
              <p className="text-xs text-zinc-400 line-clamp-1">
                {description || 'Add description...'}
              </p>
              <p className="text-xs text-emerald-400 font-mono mt-1">
                {selectedSongIds.length} Songs selected
              </p>
            </div>
          </div>

          {/* Playlist Name & Description */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1.5">
                Playlist Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Late Night Vibes, Gym Pump, Long Drive..."
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1.5">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                placeholder="Describe the mood or occasion for this playlist..."
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors resize-none"
              />
            </div>
          </div>

          {/* Color & Emoji Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Gradient selector */}
            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-400 mb-2">
                Cover Theme
              </label>
              <div className="flex flex-wrap gap-2">
                {COLOR_GRADIENTS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setSelectedGradient(g.class)}
                    className={`w-8 h-8 rounded-full bg-gradient-to-br ${g.class} border-2 transition-transform ${
                      selectedGradient === g.class
                        ? 'border-white scale-110 shadow-lg'
                        : 'border-transparent hover:scale-105'
                    }`}
                    title={g.label}
                  />
                ))}
              </div>
            </div>

            {/* Emoji Selector */}
            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-400 mb-2">
                Cover Icon
              </label>
              <div className="flex flex-wrap gap-1.5">
                {EMOJI_OPTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setSelectedEmoji(emoji)}
                    className={`w-8 h-8 rounded-lg text-lg flex items-center justify-center transition-all ${
                      selectedEmoji === emoji
                        ? 'bg-emerald-500/20 border border-emerald-500'
                        : 'bg-zinc-950 hover:bg-zinc-800'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Song Checklist Selector */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold uppercase text-zinc-400">
                Select Songs ({selectedSongIds.length} added)
              </label>
              <button
                type="button"
                onClick={() => {
                  if (selectedSongIds.length === allSongs.length) {
                    setSelectedSongIds([]);
                  } else {
                    setSelectedSongIds(allSongs.map((s) => s.id));
                  }
                }}
                className="text-xs text-emerald-400 hover:underline font-medium"
              >
                {selectedSongIds.length === allSongs.length ? 'Deselect All' : 'Select All 30 Songs'}
              </button>
            </div>

            {/* Song search inside modal */}
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                value={songFilter}
                onChange={(e) => setSongFilter(e.target.value)}
                placeholder="Filter songs to add..."
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="max-h-56 overflow-y-auto border border-zinc-800 rounded-xl bg-zinc-950 divide-y divide-zinc-800/50 p-1">
              {filteredSongs.map((song) => {
                const isChecked = selectedSongIds.includes(song.id);
                return (
                  <div
                    key={song.id}
                    onClick={() => handleToggleSong(song.id)}
                    className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors ${
                      isChecked ? 'bg-emerald-500/10' : 'hover:bg-zinc-900'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={song.coverUrl}
                        alt={song.title}
                        className="w-8 h-8 rounded-md object-cover"
                      />
                      <div>
                        <p className="text-xs font-semibold text-white">{song.title}</p>
                        <p className="text-[11px] text-zinc-400">
                          {song.artist} • <span className="text-emerald-400/80">{song.language}</span>
                        </p>
                      </div>
                    </div>

                    <div
                      className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                        isChecked
                          ? 'bg-emerald-500 border-emerald-400 text-zinc-950'
                          : 'border-zinc-700 bg-zinc-900'
                      }`}
                    >
                      {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold text-sm transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="px-7 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all hover:scale-105 active:scale-95"
            >
              Create Playlist
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
