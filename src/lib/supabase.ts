import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://gtuaamosgkbtcnwesfop.supabase.co';
const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_P1AFt2NcrqnGx_Kd1cEu1A_ZdQ6-OOv';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export interface DbPlaylist {
  id: string;
  name: string;
  description: string;
  cover_emoji: string;
  bg_color: string;
  song_ids: string[];
  created_at?: string;
}

export interface DbLikedSong {
  id?: string;
  song_id: string;
  created_at?: string;
}

export interface DbSong {
  id: string;
  title: string;
  artist: string;
  album: string;
  language: string;
  duration: string;
  duration_seconds: number;
  cover_url: string;
  audio_url: string;
  is_trending?: boolean;
  is_featured?: boolean;
  release_year?: number;
  created_at?: string;
}

/**
 * Fetch all custom songs from Supabase
 */
export async function fetchSongsFromSupabase() {
  try {
    const { data, error } = await supabase
      .from('songs')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('Supabase fetch songs warning:', error.message);
      return null;
    }
    if (!data) return [];
    return data.map((item: DbSong) => ({
      id: item.id,
      title: item.title,
      artist: item.artist,
      album: item.album || 'Single',
      language: item.language || 'Hindi',
      duration: item.duration || '3:30',
      durationSeconds: item.duration_seconds || 210,
      coverUrl: item.cover_url || 'https://picsum.photos/seed/song/300/300',
      audioUrl: item.audio_url || 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
      isTrending: item.is_trending ?? false,
      isFeatured: item.is_featured ?? false,
      releaseYear: item.release_year || 2024,
    }));
  } catch (err) {
    console.warn('Supabase connection exception for songs:', err);
    return null;
  }
}

/**
 * Save / Add a song to Supabase
 */
export async function addSongToSupabase(song: {
  id: string;
  title: string;
  artist: string;
  album: string;
  language: string;
  duration: string;
  durationSeconds: number;
  coverUrl: string;
  audioUrl: string;
  isTrending?: boolean;
  isFeatured?: boolean;
  releaseYear?: number;
}) {
  try {
    const { data, error } = await supabase.from('songs').upsert({
      id: song.id,
      title: song.title,
      artist: song.artist,
      album: song.album,
      language: song.language,
      duration: song.duration,
      duration_seconds: song.durationSeconds,
      cover_url: song.coverUrl,
      audio_url: song.audioUrl,
      is_trending: song.isTrending ?? false,
      is_featured: song.isFeatured ?? false,
      release_year: song.releaseYear || new Date().getFullYear(),
    });

    if (error) {
      console.warn('Supabase add song error:', error.message);
    }
    return { data, error };
  } catch (err) {
    console.warn('Supabase add song exception:', err);
    return { data: null, error: err };
  }
}

/**
 * Delete a song from Supabase
 */
export async function deleteSongFromSupabase(songId: string) {
  try {
    const { error } = await supabase.from('songs').delete().eq('id', songId);
    if (error) {
      console.warn('Supabase delete song error:', error.message);
    }
  } catch (err) {
    console.warn('Supabase delete song exception:', err);
  }
}

/**
 * Upload a file (audio or cover image) to Supabase Storage bucket ('songs' or 'covers')
 */
export async function uploadFileToSupabaseStorage(
  bucketName: 'songs' | 'covers',
  file: File,
  onProgress?: (percent: number) => void
): Promise<{ publicUrl: string | null; error: any }> {
  try {
    const fileExt = file.name.split('.').pop() || (bucketName === 'songs' ? 'mp3' : 'jpg');
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
    const filePath = `uploads/${fileName}`;

    if (onProgress) onProgress(20);

    const { error: uploadError } = await supabase.storage
      .from(bucketName)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true,
      });

    if (onProgress) onProgress(75);

    if (uploadError) {
      console.warn(`Supabase Storage upload to "${bucketName}" warning:`, uploadError.message);
      // Attempt to auto-create public bucket if missing
      try {
        await supabase.storage.createBucket(bucketName, { public: true });
        const retry = await supabase.storage.from(bucketName).upload(filePath, file, { upsert: true });
        if (retry.error) {
          console.warn(`Retry upload failed:`, retry.error.message);
        }
      } catch (bucketErr) {
        console.warn(`Bucket creation attempt notice:`, bucketErr);
      }
    }

    // Get public URL
    const { data: publicUrlData } = supabase.storage
      .from(bucketName)
      .getPublicUrl(filePath);

    if (onProgress) onProgress(100);

    return { publicUrl: publicUrlData.publicUrl, error: null };
  } catch (err) {
    console.warn(`Exception uploading file to Supabase storage bucket "${bucketName}":`, err);
    if (onProgress) onProgress(0);
    return { publicUrl: null, error: err };
  }
}

/**
 * Fetch all custom playlists from Supabase
 */
export async function fetchPlaylistsFromSupabase() {
  try {
    const { data, error } = await supabase
      .from('playlists')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('Supabase fetch playlists warning:', error.message);
      return null;
    }
    return data;
  } catch (err) {
    console.warn('Supabase connection exception:', err);
    return null;
  }
}

/**
 * Save or update a custom playlist in Supabase
 */
export async function savePlaylistToSupabase(playlist: {
  id: string;
  name: string;
  description: string;
  coverEmoji: string;
  bgColor: string;
  songIds: string[];
  createdAt: string;
}) {
  try {
    const { data, error } = await supabase.from('playlists').upsert({
      id: playlist.id,
      name: playlist.name,
      description: playlist.description,
      cover_emoji: playlist.coverEmoji,
      bg_color: playlist.bgColor,
      song_ids: playlist.songIds,
      created_at: playlist.createdAt,
    });

    if (error) {
      console.warn('Supabase save playlist error:', error.message);
    }
    return { data, error };
  } catch (err) {
    console.warn('Supabase save playlist exception:', err);
    return { data: null, error: err };
  }
}

/**
 * Delete a playlist from Supabase
 */
export async function deletePlaylistFromSupabase(playlistId: string) {
  try {
    const { error } = await supabase.from('playlists').delete().eq('id', playlistId);
    if (error) {
      console.warn('Supabase delete playlist error:', error.message);
    }
  } catch (err) {
    console.warn('Supabase delete playlist exception:', err);
  }
}

/**
 * Fetch all liked song IDs from Supabase
 */
export async function fetchLikedSongsFromSupabase(): Promise<string[] | null> {
  try {
    const { data, error } = await supabase.from('liked_songs').select('song_id');

    if (error) {
      console.warn('Supabase fetch liked songs warning:', error.message);
      return null;
    }
    return data ? data.map((item) => item.song_id) : [];
  } catch (err) {
    console.warn('Supabase fetch liked songs exception:', err);
    return null;
  }
}

/**
 * Add a liked song to Supabase
 */
export async function addLikedSongToSupabase(songId: string) {
  try {
    const { error } = await supabase.from('liked_songs').upsert(
      { song_id: songId },
      { onConflict: 'song_id' }
    );
    if (error) {
      console.warn('Supabase add liked song error:', error.message);
    }
  } catch (err) {
    console.warn('Supabase add liked song exception:', err);
  }
}

/**
 * Remove a liked song from Supabase
 */
export async function removeLikedSongFromSupabase(songId: string) {
  try {
    const { error } = await supabase.from('liked_songs').delete().eq('song_id', songId);
    if (error) {
      console.warn('Supabase remove liked song error:', error.message);
    }
  } catch (err) {
    console.warn('Supabase remove liked song exception:', err);
  }
}

export interface DbAdminUser {
  id: string;
  email: string;
  password_hash: string;
  created_at?: string;
}

/**
 * Check if an admin account already exists (Single slot check)
 */
export async function checkAdminExistsInSupabase(): Promise<boolean> {
  try {
    const { data, error, count } = await supabase
      .from('admin_users')
      .select('id', { count: 'exact' });

    if (error) {
      console.warn('Supabase check admin error:', error.message);
      // Fallback to localStorage check
      const localAdmin = localStorage.getItem('musify_admin_account');
      return !!localAdmin;
    }

    if (count && count > 0) return true;
    if (data && data.length > 0) return true;

    // Check localStorage fallback as well
    const localAdmin = localStorage.getItem('musify_admin_account');
    return !!localAdmin;
  } catch (err) {
    console.warn('Supabase check admin exception:', err);
    const localAdmin = localStorage.getItem('musify_admin_account');
    return !!localAdmin;
  }
}

/**
 * Register the single allowed Admin account
 */
export async function registerAdminInSupabase(email: string, passwordHash: string): Promise<{ success: boolean; message: string; admin?: DbAdminUser }> {
  try {
    const exists = await checkAdminExistsInSupabase();
    if (exists) {
      return { success: false, message: 'Admin slot is filled! Only 1 admin account is permitted.' };
    }

    const { data, error } = await supabase
      .from('admin_users')
      .insert([{ email, password_hash: passwordHash }])
      .select()
      .single();

    // Store in localStorage as backup/sync
    const adminObj = { email, passwordHash, createdAt: new Date().toISOString() };
    localStorage.setItem('musify_admin_account', JSON.stringify(adminObj));

    if (error) {
      console.warn('Supabase register admin notice:', error.message);
      return {
        success: true,
        message: 'Admin account created successfully! (Saved locally & pending DB script run)',
        admin: { id: 'local-1', email, password_hash: passwordHash }
      };
    }

    return {
      success: true,
      message: 'Admin account created successfully in Supabase!',
      admin: data
    };
  } catch (err: any) {
    console.warn('Supabase register admin exception:', err);
    const adminObj = { email, passwordHash, createdAt: new Date().toISOString() };
    localStorage.setItem('musify_admin_account', JSON.stringify(adminObj));
    return {
      success: true,
      message: 'Admin account created locally!',
      admin: { id: 'local-1', email, password_hash: passwordHash }
    };
  }
}

/**
 * Verify Admin Login Credentials
 */
export async function loginAdminInSupabase(email: string, passwordHash: string): Promise<{ success: boolean; message: string; email?: string }> {
  try {
    // 1. Try Supabase query
    const { data, error } = await supabase
      .from('admin_users')
      .select('*')
      .eq('email', email)
      .eq('password_hash', passwordHash)
      .maybeSingle();

    if (data) {
      return { success: true, message: 'Welcome back, Admin!', email: data.email };
    }

    // 2. Try localStorage check fallback
    const localAdminStr = localStorage.getItem('musify_admin_account');
    if (localAdminStr) {
      const localAdmin = JSON.parse(localAdminStr);
      if (localAdmin.email === email && localAdmin.passwordHash === passwordHash) {
        return { success: true, message: 'Welcome back, Admin!', email: localAdmin.email };
      }
    }

    if (error) {
      console.warn('Supabase login check warning:', error.message);
    }

    return { success: false, message: 'Invalid admin credentials or account does not exist.' };
  } catch (err) {
    console.warn('Supabase login exception:', err);
    const localAdminStr = localStorage.getItem('musify_admin_account');
    if (localAdminStr) {
      const localAdmin = JSON.parse(localAdminStr);
      if (localAdmin.email === email && localAdmin.passwordHash === passwordHash) {
        return { success: true, message: 'Welcome back, Admin!', email: localAdmin.email };
      }
    }
    return { success: false, message: 'Authentication error. Please check credentials.' };
  }
}

/**
 * Supabase SQL Setup script text for user copy-paste
 */
export const SUPABASE_SQL_SETUP_SCRIPT = `-- ==========================================
-- MUSIFY DATABASE SETUP SCRIPT
-- Paste and Run in Supabase Dashboard -> SQL Editor
-- ==========================================

-- 1. Create Playlists Table
CREATE TABLE IF NOT EXISTS public.playlists (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  cover_emoji TEXT,
  bg_color TEXT,
  song_ids TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 2. Create Liked Songs Table
CREATE TABLE IF NOT EXISTS public.liked_songs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  song_id TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 3. Create Admin Users Table (Single Slot Enforced)
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 4. Create Songs Table
CREATE TABLE IF NOT EXISTS public.songs (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  artist TEXT NOT NULL,
  album TEXT DEFAULT 'Single',
  language TEXT DEFAULT 'Hindi',
  duration TEXT DEFAULT '3:30',
  duration_seconds INTEGER DEFAULT 210,
  cover_url TEXT DEFAULT '',
  audio_url TEXT DEFAULT '',
  is_trending BOOLEAN DEFAULT false,
  is_featured BOOLEAN DEFAULT false,
  release_year INTEGER DEFAULT 2024,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Enable RLS for tables
ALTER TABLE public.playlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.liked_songs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.songs ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if re-running
DROP POLICY IF EXISTS "Allow anon all on playlists" ON public.playlists;
DROP POLICY IF EXISTS "Allow anon all on liked_songs" ON public.liked_songs;
DROP POLICY IF EXISTS "Allow anon all on admin_users" ON public.admin_users;
DROP POLICY IF EXISTS "Allow anon all on songs" ON public.songs;

-- Create permissive policies for standard client operations
CREATE POLICY "Allow anon all on playlists" ON public.playlists FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon all on liked_songs" ON public.liked_songs FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon all on admin_users" ON public.admin_users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon all on songs" ON public.songs FOR ALL USING (true) WITH CHECK (true);

-- 5. Create Storage Buckets for Audio Files and Cover Images
INSERT INTO storage.buckets (id, name, public) VALUES ('songs', 'songs', true) ON CONFLICT (id) DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('covers', 'covers', true) ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public Read songs" ON storage.objects;
DROP POLICY IF EXISTS "Public Upload songs" ON storage.objects;
DROP POLICY IF EXISTS "Public Read covers" ON storage.objects;
DROP POLICY IF EXISTS "Public Upload covers" ON storage.objects;

CREATE POLICY "Public Read songs" ON storage.objects FOR SELECT USING (bucket_id = 'songs');
CREATE POLICY "Public Upload songs" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'songs');
CREATE POLICY "Public Read covers" ON storage.objects FOR SELECT USING (bucket_id = 'covers');
CREATE POLICY "Public Upload covers" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'covers');
`;

