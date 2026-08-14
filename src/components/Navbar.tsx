import React, { useState } from 'react';
import { Search, Music, Sparkles, Heart, PlusCircle, X, Play, User, LogIn, LogOut, UserPlus } from 'lucide-react';
import { Song } from '../types';

interface NavbarProps {
  allSongs: Song[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onSelectSong: (song: Song) => void;
  likedSongIds: string[];
  activeSection: string;
  setActiveSection: (section: string) => void;
  openCreateModal: () => void;
  user: any;
  onOpenAuth: (mode: 'signin' | 'signup') => void;
  onSignOut: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  allSongs,
  searchQuery,
  setSearchQuery,
  onSelectSong,
  likedSongIds,
  activeSection,
  setActiveSection,
  openCreateModal,
  user,
  onOpenAuth,
  onSignOut,
}) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Filter songs live based on search query
  const filteredSongs = searchQuery.trim()
    ? allSongs.filter(
        (song) =>
          song.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          song.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
          song.album.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const handleNavClick = (sectionId: string) => {
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-800/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <div 
          onClick={() => handleNavClick('hero')} 
          className="flex items-center gap-2.5 cursor-pointer group shrink-0"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">
            <Music className="w-5 h-5 text-zinc-950 font-bold" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent">
              Musify
            </span>
            <span className="hidden sm:inline-block ml-2 text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              HD Audio
            </span>
          </div>
        </div>

        {/* Live Search Bar */}
        <div className="relative flex-1 max-w-md mx-2">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsSearchOpen(true);
              }}
              onFocus={() => setIsSearchOpen(true)}
              placeholder="Search songs, artists, films..."
              className="w-full bg-zinc-900/90 border border-zinc-800/80 rounded-full pl-10 pr-10 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setIsSearchOpen(false);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Live Search Dropdown */}
          {isSearchOpen && searchQuery.trim().length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden max-h-96 overflow-y-auto z-50 divide-y divide-zinc-800/50">
              <div className="px-4 py-2 bg-zinc-950/60 text-xs font-semibold text-zinc-400 flex items-center justify-between">
                <span>Matching Songs ({filteredSongs.length})</span>
                <span className="text-[10px] text-zinc-500">Press song to play</span>
              </div>
              {filteredSongs.length > 0 ? (
                filteredSongs.map((song) => (
                  <div
                    key={song.id}
                    onClick={() => {
                      onSelectSong(song);
                      setIsSearchOpen(false);
                    }}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-emerald-500/10 cursor-pointer transition-colors group"
                  >
                    <img
                      src={song.coverUrl}
                      alt={song.title}
                      className="w-10 h-10 rounded-lg object-cover shadow"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white group-hover:text-emerald-400 transition-colors truncate">
                        {song.title}
                      </p>
                      <p className="text-xs text-zinc-400 truncate">
                        {song.artist} • <span className="text-zinc-500">{song.album}</span>
                      </p>
                    </div>
                    <span className="text-xs font-mono text-zinc-400 px-2 py-0.5 rounded bg-zinc-800">
                      {song.language}
                    </span>
                    <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    </div>
                  </div>
                ))
              ) : (
                <div className="px-4 py-8 text-center text-zinc-500 text-sm">
                  No songs found matching "<span className="text-zinc-300">{searchQuery}</span>"
                </div>
              )}
            </div>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 text-sm font-medium text-zinc-300">
          {[
            { id: 'hero', label: 'Home' },
            { id: 'bollywood', label: 'Bollywood' },
            { id: 'tollywood', label: 'Tollywood' },
            { id: 'playlists-tab', label: 'Playlists' },
            { id: 'my-playlists', label: 'My Playlists' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`px-3 py-1.5 rounded-full transition-all ${
                activeSection === item.id
                  ? 'bg-emerald-500/10 text-emerald-400 font-semibold'
                  : 'hover:text-white hover:bg-zinc-800/50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Quick Actions & Profile */}
        <div className="flex items-center gap-2">
          {/* Create Playlist Button */}
          <button
            onClick={openCreateModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs sm:text-sm shadow-lg shadow-emerald-500/20 transition-all hover:scale-105 active:scale-95"
          >
            <PlusCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Create Playlist</span>
          </button>

          {/* Favorites counter */}
          <button
            onClick={() => handleNavClick('my-playlists')}
            className="relative p-2 text-zinc-400 hover:text-emerald-400 transition-colors"
            title="Your Liked Songs"
          >
            <Heart className="w-5 h-5" />
            {likedSongIds.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 text-zinc-950 text-[10px] font-bold flex items-center justify-center">
                {likedSongIds.length}
              </span>
            )}
          </button>

          {/* User Profile / Auth Control */}
          <div className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="w-9 h-9 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-300 hover:text-white hover:border-emerald-500/50 transition-colors"
            >
              {user ? (
                <div className="w-full h-full rounded-full bg-emerald-500 text-zinc-950 font-bold flex items-center justify-center text-xs">
                  {user.email ? user.email.charAt(0).toUpperCase() : 'U'}
                </div>
              ) : (
                <User className="w-5 h-5" />
              )}
            </button>

            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl py-2 z-50 text-sm animate-fadeIn">
                {user ? (
                  <>
                    <div className="px-4 py-2 border-b border-zinc-800">
                      <p className="font-semibold text-white truncate">{user.email}</p>
                      <p className="text-[11px] text-emerald-400 flex items-center gap-1 font-medium">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        Supabase Authenticated
                      </p>
                    </div>
                    <div className="py-1">
                      <button
                        onClick={() => {
                          handleNavClick('my-playlists');
                          setIsProfileOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-zinc-800 text-zinc-300 hover:text-white flex items-center gap-2"
                      >
                        <Heart className="w-4 h-4 text-emerald-400" /> My Favorite Tracks
                      </button>
                      <button
                        onClick={() => {
                          openCreateModal();
                          setIsProfileOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-zinc-800 text-zinc-300 hover:text-white flex items-center gap-2"
                      >
                        <PlusCircle className="w-4 h-4 text-emerald-400" /> Create New Playlist
                      </button>
                      <button
                        onClick={() => {
                          onSignOut();
                          setIsProfileOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-rose-500/10 text-rose-400 flex items-center gap-2 border-t border-zinc-800/80 mt-1"
                      >
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="px-4 py-2 border-b border-zinc-800">
                      <p className="font-semibold text-white">Guest User</p>
                      <p className="text-xs text-zinc-400">Sign in to save your playlists</p>
                    </div>
                    <div className="py-1">
                      <button
                        onClick={() => {
                          onOpenAuth('signin');
                          setIsProfileOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-zinc-800 text-zinc-300 hover:text-white flex items-center gap-2 font-medium"
                      >
                        <LogIn className="w-4 h-4 text-emerald-400" /> Sign In
                      </button>
                      <button
                        onClick={() => {
                          onOpenAuth('signup');
                          setIsProfileOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-zinc-800 text-zinc-300 hover:text-white flex items-center gap-2 font-medium"
                      >
                        <UserPlus className="w-4 h-4 text-emerald-400" /> Sign Up
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
