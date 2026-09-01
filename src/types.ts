export type Language = 'Hindi' | 'Telugu' | 'English' | 'Tamil' | 'Punjabi' | 'Malayalam' | string;

export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  language: Language;
  duration: string; // e.g. "4:22"
  durationSeconds: number; // e.g. 262
  coverUrl: string;
  audioUrl: string;
  isTrending?: boolean;
  isFeatured?: boolean;
  releaseYear?: number;
}

export interface CustomPlaylist {
  id: string;
  name: string;
  description: string;
  coverEmoji: string;
  bgColor: string; // e.g. "from-emerald-600 to-teal-900"
  songIds: string[];
  createdAt: string;
}

export interface PlaybackState {
  currentSong: Song | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  isShuffle: boolean;
  isRepeat: boolean;
  queue: Song[];
  queueIndex: number;
}
