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

-- Enable RLS for tables
ALTER TABLE public.playlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.liked_songs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if re-running
DROP POLICY IF EXISTS "Allow anon all on playlists" ON public.playlists;
DROP POLICY IF EXISTS "Allow anon all on liked_songs" ON public.liked_songs;
DROP POLICY IF EXISTS "Allow anon all on admin_users" ON public.admin_users;

-- Create permissive policies for standard client operations
CREATE POLICY "Allow anon all on playlists" ON public.playlists FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon all on liked_songs" ON public.liked_songs FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon all on admin_users" ON public.admin_users FOR ALL USING (true) WITH CHECK (true);
`;

