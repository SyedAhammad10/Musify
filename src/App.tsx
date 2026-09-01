import React, { useState, useEffect } from 'react';
import { ALL_SONGS, INITIAL_CUSTOM_PLAYLISTS } from './data/songs';
import { Song, CustomPlaylist } from './types';
import { supabase } from './supabaseClient';
import {
  fetchPlaylistsFromSupabase,
  savePlaylistToSupabase,
  deletePlaylistFromSupabase,
  fetchLikedSongsFromSupabase,
  addLikedSongToSupabase,
  removeLikedSongFromSupabase,
  fetchSongsFromSupabase,
  addSongToSupabase,
  deleteSongFromSupabase,
} from './lib/supabase';
import { Navbar } from './components/Navbar';
import { HeroBanner } from './components/HeroBanner';
import { SongRow } from './components/SongRow';
import { LanguageTabs } from './components/LanguageTabs';
import { MyPlaylistsSection } from './components/MyPlaylistsSection';
import { CreatePlaylistModal } from './components/CreatePlaylistModal';
import { AdminModal } from './components/AdminModal';
import { AuthModal } from './components/AuthModal';
import { NowPlayingBar } from './components/NowPlayingBar';
import { Footer } from './components/Footer';

export default function App() {
  const [allSongs, setAllSongs] = useState<Song[]>(ALL_SONGS);
  const [likedSongIds, setLikedSongIds] = useState<string[]>([
    'bolly-1',
    'bolly-2',
    'tolly-1',
    'tolly-3',
    'eng-1',
  ]);
  const [customPlaylists, setCustomPlaylists] = useState<CustomPlaylist[]>(
    INITIAL_CUSTOM_PLAYLISTS
  );

  const [isAdminModalOpen, setIsAdminModalOpen] = useState<boolean>(false);

  // Supabase Auth State
  const [authUser, setAuthUser] = useState<any>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'signup'>('signin');

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setAuthUser(session?.user ?? null);
    });

    // Listen to Auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleOpenAuth = (mode: 'signin' | 'signup') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setAuthUser(null);
  };

  // Sync state with Supabase on mount
  useEffect(() => {
    async function loadSupabaseData() {
      // 1. Fetch songs from Supabase table
      const dbSongs = await fetchSongsFromSupabase();
      if (dbSongs && dbSongs.length > 0) {
        const staticIds = new Set(ALL_SONGS.map((s) => s.id));
        const newDbSongs = dbSongs.filter((s) => !staticIds.has(s.id));
        setAllSongs([...newDbSongs, ...ALL_SONGS]);
      }

      // 2. Fetch playlists
      const dbPlaylists = await fetchPlaylistsFromSupabase();
      if (dbPlaylists && dbPlaylists.length > 0) {
        const formatted: CustomPlaylist[] = dbPlaylists.map((p) => ({
          id: p.id,
          name: p.name,
          description: p.description,
          coverEmoji: p.cover_emoji,
          bgColor: p.bg_color,
          songIds: p.song_ids || [],
          createdAt: p.created_at ? p.created_at.split('T')[0] : '2026-08-02',
        }));
        setCustomPlaylists(formatted);
      } else if (dbPlaylists && dbPlaylists.length === 0) {
        // Seed initial playlists to Supabase
        INITIAL_CUSTOM_PLAYLISTS.forEach((pl) => {
          savePlaylistToSupabase(pl);
        });
      }

      // 3. Fetch liked songs
      const dbLikedSongs = await fetchLikedSongsFromSupabase();
      if (dbLikedSongs && dbLikedSongs.length > 0) {
        setLikedSongIds(dbLikedSongs);
      }
    }

    loadSupabaseData();
  }, []);

  // Add Song Handler (writes to Supabase and updates local state)
  const handleAddSong = async (newSong: Song) => {
    setAllSongs((prev) => [newSong, ...prev]);
    await addSongToSupabase(newSong);
  };

  // Delete Song Handler (deletes from Supabase and updates local state)
  const handleDeleteSong = async (songId: string) => {
    setAllSongs((prev) => prev.filter((s) => s.id !== songId));
    await deleteSongFromSupabase(songId);
  };

  // Playback Queue & Active State
  const [queue, setQueue] = useState<Song[]>(ALL_SONGS);
  const [queueIndex, setQueueIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isShuffle, setIsShuffle] = useState<boolean>(false);
  const [isRepeat, setIsRepeat] = useState<boolean>(false);

  // Navigation & Search
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);

  const currentSong = queue[queueIndex] || ALL_SONGS[0];

  // Featured songs for Hero Carousel (top trending tracks across languages)
  const featuredSongs = allSongs.filter((song) => song.isFeatured || song.isTrending).slice(0, 5);

  // Filtered sub-lists for rows
  const trendingSongs = allSongs.filter((song) => song.isTrending);
  const bollywoodSongs = allSongs.filter((song) => song.language === 'Hindi');
  const tollywoodSongs = allSongs.filter((song) => song.language === 'Telugu');

  // Playback Action Handlers
  const handlePlaySong = (song: Song) => {
    // Check if song exists in current queue
    const indexInQueue = queue.findIndex((s) => s.id === song.id);
    if (indexInQueue !== -1) {
      setQueueIndex(indexInQueue);
      if (currentSong?.id === song.id) {
        setIsPlaying(!isPlaying);
      } else {
        setIsPlaying(true);
      }
    } else {
      // Append or insert to queue and play
      const newQueue = [...queue, song];
      setQueue(newQueue);
      setQueueIndex(newQueue.length - 1);
      setIsPlaying(true);
    }
  };

  const handlePlayPlaylist = (playlistSongs: Song[]) => {
    if (!playlistSongs || playlistSongs.length === 0) return;
    setQueue(playlistSongs);
    setQueueIndex(0);
    setIsPlaying(true);
  };

  const handleNextSong = () => {
    if (queue.length === 0) return;
    if (isShuffle) {
      const randomIndex = Math.floor(Math.random() * queue.length);
      setQueueIndex(randomIndex);
    } else {
      setQueueIndex((prev) => (prev + 1) % queue.length);
    }
    setIsPlaying(true);
  };

  const handlePrevSong = () => {
    if (queue.length === 0) return;
    setQueueIndex((prev) => (prev - 1 + queue.length) % queue.length);
    setIsPlaying(true);
  };

  // Like / Favorite Handler with Supabase sync
  const handleToggleLike = (songId: string) => {
    setLikedSongIds((prev) => {
      const exists = prev.includes(songId);
      if (exists) {
        removeLikedSongFromSupabase(songId);
        return prev.filter((id) => id !== songId);
      } else {
        addLikedSongToSupabase(songId);
        return [...prev, songId];
      }
    });
  };

  // Custom Playlist Handlers with Supabase sync
  const handleCreatePlaylist = (newPlaylist: CustomPlaylist) => {
    setCustomPlaylists((prev) => [newPlaylist, ...prev]);
    savePlaylistToSupabase(newPlaylist);
  };

  const handleDeletePlaylist = (playlistId: string) => {
    setCustomPlaylists((prev) => prev.filter((pl) => pl.id !== playlistId));
    deletePlaylistFromSupabase(playlistId);
  };

  const handleAddSongToPlaylist = (playlistId: string, songId: string) => {
    setCustomPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id === playlistId) {
          const updatedSongIds = pl.songIds.includes(songId)
            ? pl.songIds.filter((id) => id !== songId)
            : [...pl.songIds, songId];
          const updatedPl = { ...pl, songIds: updatedSongIds };
          savePlaylistToSupabase(updatedPl);
          return updatedPl;
        }
        return pl;
      })
    );
  };

  const handleRemoveSongFromPlaylist = (playlistId: string, songId: string) => {
    setCustomPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id === playlistId) {
          const updatedPl = {
            ...pl,
            songIds: pl.songIds.filter((id) => id !== songId),
          };
          savePlaylistToSupabase(updatedPl);
          return updatedPl;
        }
        return pl;
      })
    );
  };


  // Helper to protect private pages/actions with supabase.auth.getSession()
  const requireSession = async (): Promise<boolean> => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      handleOpenAuth('signin');
      return false;
    }
    return true;
  };

  useEffect(() => {
    // Check if user accesses /login or #login directly
    if (window.location.pathname === '/login' || window.location.hash === '#login') {
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (!session) {
          handleOpenAuth('signin');
        }
      });
    }
  }, []);

  const handleNavClick = async (sectionId: string) => {
    // Protect private pages (e.g. 'my-playlists')
    if (sectionId === 'my-playlists') {
      const hasSession = await requireSession();
      if (!hasSession) return;
    }
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOpenCreateModal = async () => {
    const hasSession = await requireSession();
    if (hasSession) {
      setIsCreateModalOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-emerald-500 selection:text-zinc-950">
      {/* Navbar */}
      <Navbar
        allSongs={allSongs}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onSelectSong={handlePlaySong}
        likedSongIds={likedSongIds}
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        openCreateModal={handleOpenCreateModal}
        user={authUser}
        onOpenAuth={handleOpenAuth}
        onSignOut={handleSignOut}
      />

      {/* Main Content Area */}
      <main className="pb-16">
        {/* Section 2: Hero Spotlight Banner */}
        <HeroBanner
          featuredSongs={featuredSongs}
          currentPlayingSong={currentSong}
          isPlaying={isPlaying}
          onPlaySong={handlePlaySong}
          onToggleLike={handleToggleLike}
          likedSongIds={likedSongIds}
        />

        {/* Section 3: Trending Now Horizontal Row */}
        <SongRow
          id="trending"
          title="🔥 Trending Now"
          subtitle="Top streamed chart-busters across Hindi, Telugu, and English"
          songs={trendingSongs}
          currentPlayingSong={currentSong}
          isPlaying={isPlaying}
          onPlaySong={handlePlaySong}
          onToggleLike={handleToggleLike}
          likedSongIds={likedSongIds}
          customPlaylists={customPlaylists}
          onAddSongToPlaylist={handleAddSongToPlaylist}
        />

        {/* Section 4: Bollywood Hits */}
        <SongRow
          id="bollywood"
          title="🎬 Bollywood Hits (Hindi)"
          subtitle="Memorable Hindi film melodies and blockbusters by Arijit Singh & A.R. Rahman"
          songs={bollywoodSongs}
          currentPlayingSong={currentSong}
          isPlaying={isPlaying}
          onPlaySong={handlePlaySong}
          onToggleLike={handleToggleLike}
          likedSongIds={likedSongIds}
          customPlaylists={customPlaylists}
          onAddSongToPlaylist={handleAddSongToPlaylist}
        />

        {/* Section 5: Tollywood Hits */}
        <SongRow
          id="tollywood"
          title="⚡ Tollywood Hits (Telugu)"
          subtitle="Oscar-winning Naatu Naatu, Sid Sriram chart-toppers & high energy cinema grooves"
          songs={tollywoodSongs}
          currentPlayingSong={currentSong}
          isPlaying={isPlaying}
          onPlaySong={handlePlaySong}
          onToggleLike={handleToggleLike}
          likedSongIds={likedSongIds}
          customPlaylists={customPlaylists}
          onAddSongToPlaylist={handleAddSongToPlaylist}
        />

        {/* Section 6: Language Playlists Tabs */}
        <LanguageTabs
          allSongs={allSongs}
          currentPlayingSong={currentSong}
          isPlaying={isPlaying}
          onPlaySong={handlePlaySong}
          onPlayPlaylist={handlePlayPlaylist}
          onToggleLike={handleToggleLike}
          likedSongIds={likedSongIds}
          customPlaylists={customPlaylists}
          onAddSongToPlaylist={handleAddSongToPlaylist}
        />

        {/* Section 7: My Playlists & Collections */}
        <MyPlaylistsSection
          customPlaylists={customPlaylists}
          allSongs={allSongs}
          likedSongIds={likedSongIds}
          onPlayPlaylist={handlePlayPlaylist}
          onPlaySong={handlePlaySong}
          openCreateModal={() => setIsCreateModalOpen(true)}
          onDeletePlaylist={handleDeletePlaylist}
          onRemoveSongFromPlaylist={handleRemoveSongFromPlaylist}
          currentPlayingSong={currentSong}
          isPlaying={isPlaying}
        />
      </main>

      {/* Section 9: Footer */}
      <Footer
        onNavClick={handleNavClick}
        onOpenAdmin={() => setIsAdminModalOpen(true)}
      />

      {/* Modal: Create Your Own Playlist */}
      <CreatePlaylistModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        allSongs={allSongs}
        onCreatePlaylist={handleCreatePlaylist}
      />

      {/* Modal: Admin Portal */}
      <AdminModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        songs={allSongs}
        playlists={customPlaylists}
        likedSongIds={likedSongIds}
        onDeletePlaylist={handleDeletePlaylist}
        onAddSong={handleAddSong}
        onDeleteSong={handleDeleteSong}
      />

      {/* Modal: User Sign In & Sign Up (Supabase Auth) */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authModalMode}
        onSuccess={(usr) => setAuthUser(usr)}
      />

      {/* Section 8: Persistent Now Playing Audio Player Bar */}
      <NowPlayingBar
        currentSong={currentSong}
        isPlaying={isPlaying}
        onPlayPauseToggle={() => setIsPlaying(!isPlaying)}
        onNextSong={handleNextSong}
        onPrevSong={handlePrevSong}
        queue={queue}
        queueIndex={queueIndex}
        onSelectQueueSong={(idx) => {
          setQueueIndex(idx);
          setIsPlaying(true);
        }}
        isShuffle={isShuffle}
        onToggleShuffle={() => setIsShuffle(!isShuffle)}
        isRepeat={isRepeat}
        onToggleRepeat={() => setIsRepeat(!isRepeat)}
        likedSongIds={likedSongIds}
        onToggleLike={handleToggleLike}
      />
    </div>
  );
}
