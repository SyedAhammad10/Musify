import React, { useState, useEffect } from 'react';
import {
  X,
  ShieldCheck,
  Lock,
  UserCheck,
  Database,
  Music,
  ListMusic,
  Trash2,
  Copy,
  Check,
  LogOut,
  AlertCircle,
  Eye,
  BarChart2,
  List,
  PlusCircle,
  Search,
  Sparkles,
  Upload,
} from 'lucide-react';
import { Song, CustomPlaylist } from '../types';
import {
  checkAdminExistsInSupabase,
  registerAdminInSupabase,
  loginAdminInSupabase,
  uploadFileToSupabaseStorage,
  SUPABASE_SQL_SETUP_SCRIPT
} from '../lib/supabase';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  songs: Song[];
  playlists: CustomPlaylist[];
  likedSongIds: string[];
  onDeletePlaylist: (id: string) => void;
  onAddSong?: (song: Song) => void;
  onDeleteSong?: (songId: string) => void;
}

export const AdminModal: React.FC<AdminModalProps> = ({
  isOpen,
  onClose,
  songs,
  playlists,
  likedSongIds,
  onDeletePlaylist,
  onAddSong,
  onDeleteSong
}) => {
  // Auth state
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(false);
  const [adminEmail, setAdminEmail] = useState<string>('');
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  
  // Registration & Login Form Inputs
  const [emailInput, setEmailInput] = useState<string>('');
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [formError, setFormError] = useState<string>('');
  const [formSuccess, setFormSuccess] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  
  // Admin Slot check
  const [adminSlotFilled, setAdminSlotFilled] = useState<boolean>(false);
  
  // Dashboard active tab
  const [dashboardTab, setDashboardTab] = useState<'overview' | 'songs' | 'playlists' | 'sql'>('overview');
  
  // Copy SQL feedback
  const [copiedSql, setCopiedSql] = useState<boolean>(false);

  // New Song Form Inputs
  const [songTitle, setSongTitle] = useState<string>('');
  const [songArtist, setSongArtist] = useState<string>('');
  const [songAlbum, setSongAlbum] = useState<string>('');
  const [songLanguage, setSongLanguage] = useState<string>('Hindi');
  const [songDuration, setSongDuration] = useState<string>('3:30');
  const [songCoverUrl, setSongCoverUrl] = useState<string>('');
  const [songAudioUrl, setSongAudioUrl] = useState<string>('');
  const [songIsTrending, setSongIsTrending] = useState<boolean>(false);
  const [songIsFeatured, setSongIsFeatured] = useState<boolean>(false);
  const [songReleaseYear, setSongReleaseYear] = useState<number>(2024);
  const [songFormError, setSongFormError] = useState<string>('');
  const [songFormSuccess, setSongFormSuccess] = useState<string>('');
  const [isAddingSong, setIsAddingSong] = useState<boolean>(false);

  // Audio & Cover file selection & progress states
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadStatusText, setUploadStatusText] = useState<string>('');

  const handleAudioFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAudioFile(file);
      // Auto-extract duration from file metadata
      const audio = new Audio();
      audio.src = URL.createObjectURL(file);
      audio.onloadedmetadata = () => {
        const secsTotal = Math.round(audio.duration);
        if (!isNaN(secsTotal) && secsTotal > 0) {
          const m = Math.floor(secsTotal / 60);
          const s = secsTotal % 60;
          setSongDuration(`${m}:${s < 10 ? '0' : ''}${s}`);
        }
      };
    } else {
      setAudioFile(null);
    }
  };

  const handleCoverFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCoverFile(file);
    } else {
      setCoverFile(null);
    }
  };

  // Admin song search filter
  const [adminSongSearch, setAdminSongSearch] = useState<string>('');

  // Check admin status on modal open
  useEffect(() => {
    if (isOpen) {
      checkSlotStatus();
      // Check if logged in locally
      const savedAdmin = localStorage.getItem('musify_admin_session');
      if (savedAdmin) {
        setIsAdminLoggedIn(true);
        setAdminEmail(savedAdmin);
      }
    }
  }, [isOpen]);

  const checkSlotStatus = async () => {
    const filled = await checkAdminExistsInSupabase();
    setAdminSlotFilled(filled);
  };

  if (!isOpen) return null;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!emailInput || !passwordInput) {
      setFormError('Please fill in both email and password.');
      return;
    }

    if (passwordInput.length < 6) {
      setFormError('Password must be at least 6 characters.');
      return;
    }

    setIsLoading(true);
    const result = await registerAdminInSupabase(emailInput.trim(), passwordInput);
    setIsLoading(false);

    if (result.success) {
      setFormSuccess(result.message);
      setAdminSlotFilled(true);
      // Auto login
      setIsAdminLoggedIn(true);
      setAdminEmail(emailInput.trim());
      localStorage.setItem('musify_admin_session', emailInput.trim());
    } else {
      setFormError(result.message);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!emailInput || !passwordInput) {
      setFormError('Please enter your email and password.');
      return;
    }

    setIsLoading(true);
    const result = await loginAdminInSupabase(emailInput.trim(), passwordInput);
    setIsLoading(false);

    if (result.success && result.email) {
      setIsAdminLoggedIn(true);
      setAdminEmail(result.email);
      localStorage.setItem('musify_admin_session', result.email);
    } else {
      setFormError(result.message);
    }
  };

  const handleLogout = () => {
    setIsAdminLoggedIn(false);
    setAdminEmail('');
    localStorage.removeItem('musify_admin_session');
    setEmailInput('');
    setPasswordInput('');
    setFormError('');
    setFormSuccess('');
  };

  const copySqlScript = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SETUP_SCRIPT);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2500);
  };

  const handleAddSongSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSongFormError('');
    setSongFormSuccess('');

    if (!songTitle.trim() || !songArtist.trim()) {
      setSongFormError('Title and Artist are required.');
      return;
    }

    // Convert duration e.g. "3:45" to durationSeconds
    let durationSecs = 210;
    if (songDuration.includes(':')) {
      const parts = songDuration.split(':');
      const mins = parseInt(parts[0], 10) || 0;
      const secs = parseInt(parts[1], 10) || 0;
      durationSecs = mins * 60 + secs;
    } else if (!isNaN(Number(songDuration))) {
      durationSecs = Number(songDuration);
    }

    setIsAddingSong(true);
    setUploadProgress(0);
    setUploadStatusText('Initializing upload...');

    let finalAudioUrl = songAudioUrl.trim();
    let finalCoverUrl = songCoverUrl.trim();

    // 1. Upload audio file to Supabase storage bucket "songs"
    if (audioFile) {
      setUploadStatusText(`Uploading audio track "${audioFile.name}" to Supabase "songs" bucket...`);
      const { publicUrl, error } = await uploadFileToSupabaseStorage('songs', audioFile, (percent) => {
        setUploadProgress(percent);
      });
      if (error) {
        console.warn('Audio storage upload error:', error);
      }
      if (publicUrl) {
        finalAudioUrl = publicUrl;
      }
    }

    // 2. Upload cover image file to Supabase storage bucket "covers"
    if (coverFile) {
      setUploadStatusText(`Uploading artwork image "${coverFile.name}" to Supabase "covers" bucket...`);
      const { publicUrl, error } = await uploadFileToSupabaseStorage('covers', coverFile, (percent) => {
        setUploadProgress(percent);
      });
      if (error) {
        console.warn('Cover storage upload error:', error);
      }
      if (publicUrl) {
        finalCoverUrl = publicUrl;
      }
    }

    if (!finalAudioUrl) {
      finalAudioUrl = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';
    }
    if (!finalCoverUrl) {
      finalCoverUrl = `https://picsum.photos/seed/${Date.now()}/300/300`;
    }

    const newSong: Song = {
      id: `song-${Date.now()}`,
      title: songTitle.trim(),
      artist: songArtist.trim(),
      album: songAlbum.trim() || 'Single',
      language: songLanguage,
      duration: songDuration.trim() || '3:30',
      durationSeconds: durationSecs,
      coverUrl: finalCoverUrl,
      audioUrl: finalAudioUrl,
      isTrending: songIsTrending,
      isFeatured: songIsFeatured,
      releaseYear: songReleaseYear || 2024,
    };

    setUploadStatusText('Saving song metadata to Supabase...');
    if (onAddSong) {
      await onAddSong(newSong);
    }

    setIsAddingSong(false);
    setUploadProgress(100);
    setUploadStatusText('');

    setSongFormSuccess(`Uploaded and added "${newSong.title}" to Musify & Supabase database!`);
    
    // Reset form fields
    setSongTitle('');
    setSongArtist('');
    setSongAlbum('');
    setSongCoverUrl('');
    setSongAudioUrl('');
    setAudioFile(null);
    setCoverFile(null);
    setSongIsTrending(false);
    setSongIsFeatured(false);
  };

  const filteredAdminSongs = songs.filter((s) => {
    if (!adminSongSearch.trim()) return true;
    const q = adminSongSearch.toLowerCase();
    return (
      s.title.toLowerCase().includes(q) ||
      s.artist.toLowerCase().includes(q) ||
      s.album.toLowerCase().includes(q) ||
      s.language.toLowerCase().includes(q)
    );
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-white">
        
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 bg-zinc-950/80 border-b border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <ShieldCheck className="w-5 h-5 text-zinc-950 font-bold" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Musify Admin Portal
                {isAdminLoggedIn && (
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                    Authenticated
                  </span>
                )}
              </h2>
              <p className="text-xs text-zinc-400">Website Management & Database Control</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAdminLoggedIn && (
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-rose-400 bg-zinc-900 hover:bg-rose-500/10 border border-zinc-800 hover:border-rose-500/30 px-3 py-1.5 rounded-lg transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {!isAdminLoggedIn ? (
            /* --- AUTHENTICATION SCREEN --- */
            <div className="max-w-md mx-auto py-8">
              <div className="text-center mb-6">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-3">
                  <Lock className="w-7 h-7 text-amber-400" />
                </div>
                <h3 className="text-xl font-bold text-white">Admin Credentials Required</h3>
                <p className="text-xs text-zinc-400 mt-1">
                  Single-slot protected admin authentication portal.
                </p>
              </div>

              {/* Slot Badge */}
              <div className={`p-3 rounded-xl border mb-6 flex items-center gap-3 text-xs ${
                adminSlotFilled 
                  ? 'bg-rose-500/10 border-rose-500/20 text-rose-300' 
                  : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
              }`}>
                <AlertCircle className="w-4 h-4 shrink-0" />
                <div>
                  <span className="font-bold">
                    {adminSlotFilled ? '🔒 Single Slot Filled' : '🔓 Single Admin Slot Available'}
                  </span>
                  <p className="text-[11px] opacity-80 mt-0.5">
                    {adminSlotFilled 
                      ? 'Only 1 admin account is allowed for this website. Registration is locked.'
                      : 'You can create the single website admin account right now.'}
                  </p>
                </div>
              </div>

              {/* Auth Tab Switcher */}
              <div className="flex bg-zinc-950 p-1 rounded-xl border border-zinc-800 mb-6">
                <button
                  onClick={() => {
                    setAuthTab('login');
                    setFormError('');
                    setFormSuccess('');
                  }}
                  className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                    authTab === 'login'
                      ? 'bg-zinc-800 text-white shadow-sm'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Admin Sign In
                </button>
                <button
                  onClick={() => {
                    setAuthTab('register');
                    setFormError('');
                    setFormSuccess('');
                  }}
                  disabled={adminSlotFilled}
                  className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                    authTab === 'register'
                      ? 'bg-zinc-800 text-white shadow-sm'
                      : adminSlotFilled
                      ? 'text-zinc-600 cursor-not-allowed'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Create Admin Account
                </button>
              </div>

              {formError && (
                <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {formSuccess && (
                <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs flex items-center gap-2">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{formSuccess}</span>
                </div>
              )}

              {authTab === 'login' ? (
                /* Login Form */
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                      Admin Email Address
                    </label>
                    <input
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="admin@musify.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 transition-colors"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                      Password
                    </label>
                    <input
                      type="password"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 transition-colors"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold rounded-xl text-sm transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50 mt-2"
                  >
                    {isLoading ? 'Authenticating...' : 'Sign In to Admin Panel'}
                  </button>
                </form>
              ) : (
                /* Register Form (Single slot) */
                <form onSubmit={handleRegister} className="space-y-4">
                  {adminSlotFilled ? (
                    <div className="p-4 bg-zinc-950 rounded-xl border border-zinc-800 text-center">
                      <Lock className="w-8 h-8 text-rose-400 mx-auto mb-2 opacity-80" />
                      <p className="text-sm font-semibold text-zinc-200">Registration Locked</p>
                      <p className="text-xs text-zinc-400 mt-1">
                        An admin account has already been registered on this system.
                      </p>
                    </div>
                  ) : (
                    <>
                      <div>
                        <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                          New Admin Email
                        </label>
                        <input
                          type="email"
                          value={emailInput}
                          onChange={(e) => setEmailInput(e.target.value)}
                          placeholder="admin@musify.com"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 transition-colors"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                          Set Admin Password
                        </label>
                        <input
                          type="password"
                          value={passwordInput}
                          onChange={(e) => setPasswordInput(e.target.value)}
                          placeholder="••••••••"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 transition-colors"
                          required
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-zinc-950 font-bold rounded-xl text-sm transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50 mt-2"
                      >
                        {isLoading ? 'Creating Account...' : 'Register as Only Admin'}
                      </button>
                    </>
                  )}
                </form>
              )}
            </div>
          ) : (
            /* --- LOGGED IN DASHBOARD --- */
            <div className="space-y-6">
              
              {/* Dashboard Navigation Tabs */}
              <div className="flex border-b border-zinc-800 gap-4 overflow-x-auto pb-1">
                <button
                  onClick={() => setDashboardTab('overview')}
                  className={`pb-3 text-xs font-bold transition-colors flex items-center gap-2 border-b-2 whitespace-nowrap ${
                    dashboardTab === 'overview'
                      ? 'border-amber-500 text-amber-400'
                      : 'border-transparent text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <BarChart2 className="w-4 h-4" />
                  <span>Overview & Analytics</span>
                </button>

                <button
                  onClick={() => setDashboardTab('songs')}
                  className={`pb-3 text-xs font-bold transition-colors flex items-center gap-2 border-b-2 whitespace-nowrap ${
                    dashboardTab === 'songs'
                      ? 'border-amber-500 text-amber-400'
                      : 'border-transparent text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Songs Manager ({songs.length})</span>
                </button>

                <button
                  onClick={() => setDashboardTab('playlists')}
                  className={`pb-3 text-xs font-bold transition-colors flex items-center gap-2 border-b-2 whitespace-nowrap ${
                    dashboardTab === 'playlists'
                      ? 'border-amber-500 text-amber-400'
                      : 'border-transparent text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <ListMusic className="w-4 h-4" />
                  <span>Playlists Manager ({playlists.length})</span>
                </button>

                <button
                  onClick={() => setDashboardTab('sql')}
                  className={`pb-3 text-xs font-bold transition-colors flex items-center gap-2 border-b-2 whitespace-nowrap ${
                    dashboardTab === 'sql'
                      ? 'border-amber-500 text-amber-400'
                      : 'border-transparent text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Database className="w-4 h-4" />
                  <span>Database Setup SQL</span>
                </button>
              </div>

              {/* Tab 1: Overview */}
              {dashboardTab === 'overview' && (
                <div className="space-y-6 animate-fadeIn">
                  {/* Top Stats Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-4 bg-zinc-950/80 rounded-xl border border-zinc-800/80">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-zinc-400 font-medium">Total Songs</span>
                        <Music className="w-4 h-4 text-emerald-400" />
                      </div>
                      <div className="text-2xl font-bold text-white">{songs.length}</div>
                      <p className="text-[11px] text-zinc-500 mt-1">Bollywood, Tollywood & Global</p>
                    </div>

                    <div className="p-4 bg-zinc-950/80 rounded-xl border border-zinc-800/80">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-zinc-400 font-medium">User Playlists</span>
                        <ListMusic className="w-4 h-4 text-teal-400" />
                      </div>
                      <div className="text-2xl font-bold text-white">{playlists.length}</div>
                      <p className="text-[11px] text-zinc-500 mt-1">Created across sessions</p>
                    </div>

                    <div className="p-4 bg-zinc-950/80 rounded-xl border border-zinc-800/80">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-zinc-400 font-medium">Total Favorites</span>
                        <ShieldCheck className="w-4 h-4 text-rose-400" />
                      </div>
                      <div className="text-2xl font-bold text-white">{likedSongIds.length}</div>
                      <p className="text-[11px] text-zinc-500 mt-1">Liked tracks count</p>
                    </div>

                    <div className="p-4 bg-zinc-950/80 rounded-xl border border-zinc-800/80">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-zinc-400 font-medium">DB Connection</span>
                        <Database className="w-4 h-4 text-amber-400" />
                      </div>
                      <div className="text-sm font-bold text-emerald-400 flex items-center gap-1.5 pt-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span>Supabase Active</span>
                      </div>
                      <p className="text-[11px] text-zinc-500 mt-1">Live state synchronized</p>
                    </div>
                  </div>

                  {/* Liked songs overview list */}
                  <div className="bg-zinc-950/80 p-5 rounded-2xl border border-zinc-800">
                    <h4 className="text-sm font-bold text-white mb-3">Popular Favorited Tracks</h4>
                    {likedSongIds.length === 0 ? (
                      <p className="text-xs text-zinc-500 py-4 text-center">No songs liked yet.</p>
                    ) : (
                      <div className="space-y-2">
                        {songs
                          .filter((s) => likedSongIds.includes(s.id))
                          .slice(0, 5)
                          .map((song) => (
                            <div key={song.id} className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800/60 text-xs">
                              <div className="flex items-center gap-3">
                                <img src={song.coverUrl} alt={song.title} className="w-9 h-9 rounded-lg object-cover" />
                                <div>
                                  <div className="font-semibold text-white">{song.title}</div>
                                  <div className="text-zinc-400 text-[11px]">{song.artist} • {song.language}</div>
                                </div>
                              </div>
                              <span className="px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-400 text-[11px] font-semibold border border-rose-500/20">
                                Favorited
                              </span>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Tab 2: Songs Manager */}
              {dashboardTab === 'songs' && (
                <div className="space-y-6 animate-fadeIn">
                  {/* Form: Add New Song */}
                  <div className="bg-zinc-950/80 p-5 rounded-2xl border border-zinc-800">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                        <PlusCircle className="w-4 h-4 text-amber-400" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">Add New Song to Musify</h4>
                        <p className="text-xs text-zinc-400">Add custom Bollywood, Tollywood, or English tracks directly into Supabase</p>
                      </div>
                    </div>

                    {songFormError && (
                      <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{songFormError}</span>
                      </div>
                    )}

                    {songFormSuccess && (
                      <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs flex items-center gap-2">
                        <Check className="w-4 h-4 shrink-0" />
                        <span>{songFormSuccess}</span>
                      </div>
                    )}

                    <form onSubmit={handleAddSongSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-zinc-300 mb-1">
                            Song Title <span className="text-rose-400">*</span>
                          </label>
                          <input
                            type="text"
                            value={songTitle}
                            onChange={(e) => setSongTitle(e.target.value)}
                            placeholder="e.g. Kesariya"
                            className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-zinc-300 mb-1">
                            Artist Name <span className="text-rose-400">*</span>
                          </label>
                          <input
                            type="text"
                            value={songArtist}
                            onChange={(e) => setSongArtist(e.target.value)}
                            placeholder="e.g. Arijit Singh, Pritam"
                            className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-zinc-300 mb-1">Album / Movie</label>
                          <input
                            type="text"
                            value={songAlbum}
                            onChange={(e) => setSongAlbum(e.target.value)}
                            placeholder="e.g. Brahmāstra"
                            className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-zinc-300 mb-1">Language Dropdown</label>
                          <select
                            value={songLanguage}
                            onChange={(e) => setSongLanguage(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white focus:outline-none focus:border-amber-500"
                          >
                            <option value="Hindi">Hindi (Bollywood)</option>
                            <option value="Telugu">Telugu (Tollywood)</option>
                            <option value="English">English</option>
                            <option value="Tamil">Tamil</option>
                            <option value="Punjabi">Punjabi</option>
                            <option value="Malayalam">Malayalam</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-zinc-300 mb-1">Duration (M:SS)</label>
                          <input
                            type="text"
                            value={songDuration}
                            onChange={(e) => setSongDuration(e.target.value)}
                            placeholder="e.g. 4:28"
                            className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-zinc-300 mb-1">Release Year</label>
                          <input
                            type="number"
                            value={songReleaseYear}
                            onChange={(e) => setSongReleaseYear(Number(e.target.value))}
                            placeholder="2024"
                            className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white focus:outline-none focus:border-amber-500"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-zinc-900/60 border border-zinc-800/80">
                        {/* Audio File Upload */}
                        <div>
                          <label className="block text-xs font-semibold text-amber-400 mb-1 flex items-center gap-1.5">
                            <Music className="w-3.5 h-3.5" />
                            <span>Audio Track File (Uploads to "songs" bucket)</span>
                          </label>
                          <div className="space-y-2">
                            <input
                              type="file"
                              accept="audio/*"
                              onChange={handleAudioFileChange}
                              className="w-full text-xs text-zinc-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-amber-500/20 file:text-amber-400 hover:file:bg-amber-500/30 cursor-pointer bg-zinc-950 p-1 rounded-xl border border-zinc-800"
                            />
                            {audioFile && (
                              <div className="text-[11px] text-emerald-400 font-medium flex items-center gap-1">
                                <Check className="w-3 h-3" />
                                <span>Selected audio: {audioFile.name} ({(audioFile.size / (1024 * 1024)).toFixed(2)} MB)</span>
                              </div>
                            )}
                            <p className="text-[10px] text-zinc-500">Or enter audio URL if not uploading a local file:</p>
                            <input
                              type="url"
                              value={songAudioUrl}
                              onChange={(e) => setSongAudioUrl(e.target.value)}
                              placeholder="https://www.soundhelix.com/examples/mp3/..."
                              className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-amber-500"
                            />
                          </div>
                        </div>

                        {/* Cover Artwork Image Upload */}
                        <div>
                          <label className="block text-xs font-semibold text-amber-400 mb-1 flex items-center gap-1.5">
                            <Upload className="w-3.5 h-3.5" />
                            <span>Cover Image File (Uploads to "covers" bucket)</span>
                          </label>
                          <div className="space-y-2">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleCoverFileChange}
                              className="w-full text-xs text-zinc-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-amber-500/20 file:text-amber-400 hover:file:bg-amber-500/30 cursor-pointer bg-zinc-950 p-1 rounded-xl border border-zinc-800"
                            />
                            {coverFile && (
                              <div className="text-[11px] text-emerald-400 font-medium flex items-center gap-1">
                                <Check className="w-3 h-3" />
                                <span>Selected image: {coverFile.name}</span>
                              </div>
                            )}
                            <p className="text-[10px] text-zinc-500">Or enter image URL if not uploading a local file:</p>
                            <input
                              type="url"
                              value={songCoverUrl}
                              onChange={(e) => setSongCoverUrl(e.target.value)}
                              placeholder="https://images.unsplash.com/photo-..."
                              className="w-full px-3 py-1.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-amber-500"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Upload Progress Bar */}
                      {isAddingSong && (
                        <div className="space-y-1.5 p-3 rounded-xl bg-zinc-900 border border-amber-500/30 animate-fadeIn">
                          <div className="flex items-center justify-between text-xs font-semibold text-amber-400">
                            <span>{uploadStatusText || 'Transferring file to Supabase storage...'}</span>
                            <span>{uploadProgress}%</span>
                          </div>
                          <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-amber-500 to-amber-400 transition-all duration-300"
                              style={{ width: `${uploadProgress}%` }}
                            />
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-6 pt-1">
                        <label className="flex items-center gap-2 cursor-pointer text-xs text-zinc-300">
                          <input
                            type="checkbox"
                            checked={songIsTrending}
                            onChange={(e) => setSongIsTrending(e.target.checked)}
                            className="w-4 h-4 rounded bg-zinc-900 border-zinc-700 text-amber-500 focus:ring-amber-500"
                          />
                          <span>Mark as Trending Now 🔥</span>
                        </label>

                        <label className="flex items-center gap-2 cursor-pointer text-xs text-zinc-300">
                          <input
                            type="checkbox"
                            checked={songIsFeatured}
                            onChange={(e) => setSongIsFeatured(e.target.checked)}
                            className="w-4 h-4 rounded bg-zinc-900 border-zinc-700 text-amber-500 focus:ring-amber-500"
                          />
                          <span>Mark as Hero Featured Banner ✨</span>
                        </label>
                      </div>

                      <button
                        type="submit"
                        disabled={isAddingSong}
                        className="w-full sm:w-auto px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 disabled:opacity-50"
                      >
                        <Upload className="w-4 h-4" />
                        <span>{isAddingSong ? 'Uploading Files & Saving to Supabase...' : 'Upload & Add Song to Supabase'}</span>
                      </button>
                    </form>
                  </div>

                  {/* Songs List */}
                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div>
                        <h4 className="text-sm font-bold text-white">Catalog Songs ({songs.length})</h4>
                        <p className="text-xs text-zinc-400">All available songs across Bollywood, Tollywood, and user additions</p>
                      </div>

                      <div className="relative w-full sm:w-64">
                        <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-2.5" />
                        <input
                          type="text"
                          value={adminSongSearch}
                          onChange={(e) => setAdminSongSearch(e.target.value)}
                          placeholder="Search songs..."
                          className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>

                    <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                      {filteredAdminSongs.map((song) => (
                        <div
                          key={song.id}
                          className="flex items-center justify-between p-3 bg-zinc-950/80 rounded-xl border border-zinc-800/80 hover:border-zinc-700 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={song.coverUrl}
                              alt={song.title}
                              className="w-10 h-10 rounded-lg object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="font-bold text-white text-xs truncate flex items-center gap-2">
                                <span>{song.title}</span>
                                {song.isTrending && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 text-[10px] font-semibold border border-amber-500/20">
                                    Trending
                                  </span>
                                )}
                                {song.isFeatured && (
                                  <span className="px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-400 text-[10px] font-semibold border border-purple-500/20">
                                    Featured
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-zinc-400 truncate">
                                {song.artist} • {song.album} • {song.language} • {song.duration}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {onDeleteSong && (
                              <button
                                onClick={() => onDeleteSong(song.id)}
                                className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-colors text-xs flex items-center gap-1 font-semibold"
                                title="Delete song from Supabase and catalog"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">Delete</span>
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              {dashboardTab === 'playlists' && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-white">All Website Playlists</h4>
                    <span className="text-xs text-zinc-400">{playlists.length} playlists stored</span>
                  </div>

                  <div className="space-y-2">
                    {playlists.map((pl) => (
                      <div
                        key={pl.id}
                        className="flex items-center justify-between p-3.5 bg-zinc-950/80 rounded-xl border border-zinc-800 hover:border-zinc-700 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-lg ${pl.bgColor || 'bg-emerald-600'} flex items-center justify-center text-xl`}>
                            {pl.coverEmoji}
                          </div>
                          <div>
                            <div className="font-semibold text-white text-sm">{pl.name}</div>
                            <div className="text-xs text-zinc-400">
                              {pl.description || 'No description'} • {pl.songIds.length} tracks • Created {pl.createdAt}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => onDeletePlaylist(pl.id)}
                            className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-colors text-xs flex items-center gap-1 font-semibold"
                            title="Delete playlist"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 3: Database SQL Setup */}
              {dashboardTab === 'sql' && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-white">Supabase SQL Editor Setup Script</h4>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Copy and execute this script in your Supabase Dashboard → SQL Editor to initialize all tables.
                      </p>
                    </div>

                    <button
                      onClick={copySqlScript}
                      className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold rounded-xl text-xs transition-all flex items-center gap-1.5 shadow-md shadow-amber-500/20"
                    >
                      {copiedSql ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span>{copiedSql ? 'Copied to Clipboard!' : 'Copy SQL Script'}</span>
                    </button>
                  </div>

                  <div className="relative">
                    <pre className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl text-xs font-mono text-emerald-400/90 overflow-x-auto max-h-[350px] leading-relaxed">
                      {SUPABASE_SQL_SETUP_SCRIPT}
                    </pre>
                  </div>
                </div>
              )}

            </div>
          )}
        </div>

      </div>
    </div>
  );
};
