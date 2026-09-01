import React, { useRef, useEffect, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Shuffle,
  Repeat,
  Heart,
  ListMusic,
  X,
  Music2,
  AlertCircle,
} from 'lucide-react';
import { Song } from '../types';

interface NowPlayingBarProps {
  currentSong: Song | null;
  isPlaying: boolean;
  onPlayPauseToggle: () => void;
  onNextSong: () => void;
  onPrevSong: () => void;
  queue: Song[];
  queueIndex: number;
  onSelectQueueSong: (index: number) => void;
  isShuffle: boolean;
  onToggleShuffle: () => void;
  isRepeat: boolean;
  onToggleRepeat: () => void;
  likedSongIds: string[];
  onToggleLike: (songId: string) => void;
}

export const NowPlayingBar: React.FC<NowPlayingBarProps> = ({
  currentSong,
  isPlaying,
  onPlayPauseToggle,
  onNextSong,
  onPrevSong,
  queue,
  queueIndex,
  onSelectQueueSong,
  isShuffle,
  onToggleShuffle,
  isRepeat,
  onToggleRepeat,
  likedSongIds,
  onToggleLike,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [isQueueOpen, setIsQueueOpen] = useState(false);
  const [audioError, setAudioError] = useState(false);

  // Web Audio Synth Fallback when external audio stream fails
  const synthCtxRef = useRef<AudioContext | null>(null);
  const synthIntervalRef = useRef<number | null>(null);

  // Synth melody loop generator
  const playSynthNote = (freq: number) => {
    try {
      if (!synthCtxRef.current) {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        synthCtxRef.current = new AudioContextClass();
      }
      const ctx = synthCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      const targetVol = isMuted ? 0 : volume * 0.15;
      gain.gain.setValueAtTime(targetVol, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.6);
    } catch (e) {
      console.warn('Web Audio synth error:', e);
    }
  };

  // Fallback timer and synth loop when audioError occurs
  useEffect(() => {
    if (!audioError || !isPlaying) {
      if (synthIntervalRef.current) {
        clearInterval(synthIntervalRef.current);
        synthIntervalRef.current = null;
      }
      return;
    }

    const notes = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25]; // C4 to C5 scale
    let noteIdx = 0;

    synthIntervalRef.current = window.setInterval(() => {
      setCurrentTime((prev) => {
        const totalDur = duration || currentSong?.durationSeconds || 240;
        if (prev >= totalDur) {
          onNextSong();
          return 0;
        }
        return prev + 1;
      });

      // Play soft musical note
      const freq = notes[noteIdx % notes.length];
      playSynthNote(freq);
      noteIdx++;
    }, 1000);

    return () => {
      if (synthIntervalRef.current) {
        clearInterval(synthIntervalRef.current);
        synthIntervalRef.current = null;
      }
    };
  }, [audioError, isPlaying, volume, isMuted, currentSong, duration]);

  // Sync audio source when song changes
  useEffect(() => {
    if (!currentSong) return;

    setAudioError(false);
    setCurrentTime(0);

    if (audioRef.current) {
      audioRef.current.src = currentSong.audioUrl;
      audioRef.current.load();
      if (isPlaying) {
        audioRef.current.play().catch((err) => {
          console.warn('Audio play request interrupted or blocked, fallback synth active:', err);
          setAudioError(true);
        });
      }
    }
  }, [currentSong]);

  // Sync play/pause state
  useEffect(() => {
    if (!audioRef.current || !currentSong) return;

    if (isPlaying) {
      audioRef.current.play().catch((err) => {
        console.warn('Audio play failed, fallback synth active:', err);
        setAudioError(true);
      });
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying]);

  // Sync volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  if (!currentSong) return null;

  const isLiked = likedSongIds.includes(currentSong.id);

  // Formatting seconds into "M:SS"
  const formatTime = (secs: number) => {
    if (isNaN(secs) || secs <= 0) return '0:00';
    const mins = Math.floor(secs / 60);
    const remainingSecs = Math.floor(secs % 60);
    return `${mins}:${remainingSecs < 10 ? '0' : ''}${remainingSecs}`;
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    setCurrentTime(newTime);
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = parseFloat(e.target.value);
    setVolume(newVol);
    if (newVol > 0 && isMuted) {
      setIsMuted(false);
    }
  };

  return (
    <>
      {/* Real Hidden Audio Element */}
      <audio
        ref={audioRef}
        onTimeUpdate={() => {
          if (audioRef.current) {
            setCurrentTime(audioRef.current.currentTime);
          }
        }}
        onLoadedMetadata={() => {
          if (audioRef.current) {
            setDuration(audioRef.current.duration || currentSong.durationSeconds);
          }
        }}
        onEnded={() => {
          if (isRepeat && audioRef.current) {
            audioRef.current.currentTime = 0;
            audioRef.current.play();
          } else {
            onNextSong();
          }
        }}
        onError={() => {
          console.warn('Audio stream error fallback activated');
          setAudioError(true);
        }}
      />

      {/* Floating Persistent Now Playing Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-zinc-950/95 backdrop-blur-2xl border-t border-zinc-800/90 shadow-[0_-10px_30px_rgba(0,0,0,0.8)] px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Left: Track Thumbnail & Title */}
          <div className="flex items-center gap-3.5 min-w-0 w-1/4">
            <div className="relative group shrink-0">
              <img
                src={currentSong.coverUrl}
                alt={currentSong.title}
                className="w-12 h-12 rounded-xl object-cover shadow-md border border-zinc-800"
              />
              <div className="absolute inset-0 rounded-xl bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Music2 className="w-5 h-5 text-emerald-400 animate-pulse" />
              </div>
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-white truncate hover:underline cursor-pointer">
                  {currentSong.title}
                </h4>
                <span className="text-[10px] font-bold uppercase px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
                  {currentSong.language}
                </span>
              </div>
              <p className="text-xs text-zinc-400 truncate mt-0.5">
                {currentSong.artist} • <span className="text-zinc-500">{currentSong.album}</span>
              </p>
            </div>

            {/* Favorite button */}
            <button
              onClick={() => onToggleLike(currentSong.id)}
              className={`p-1.5 rounded-full transition-colors shrink-0 hidden sm:block ${
                isLiked ? 'text-rose-500' : 'text-zinc-500 hover:text-white'
              }`}
              title={isLiked ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Center: Controls & Progress Seekbar */}
          <div className="flex flex-col items-center flex-1 max-w-xl px-2">
            {/* Control buttons */}
            <div className="flex items-center gap-4 sm:gap-6 mb-1">
              <button
                onClick={onToggleShuffle}
                className={`p-1.5 rounded-full transition-colors ${
                  isShuffle ? 'text-emerald-400' : 'text-zinc-500 hover:text-zinc-300'
                }`}
                title="Shuffle Queue"
              >
                <Shuffle className="w-4 h-4" />
              </button>

              <button
                onClick={onPrevSong}
                className="text-zinc-300 hover:text-white transition-colors"
                title="Previous Track"
              >
                <SkipBack className="w-5 h-5 fill-current" />
              </button>

              <button
                onClick={onPlayPauseToggle}
                className="w-10 h-10 rounded-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 flex items-center justify-center shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95 transition-all"
                title={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5 fill-current" />
                ) : (
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                )}
              </button>

              <button
                onClick={onNextSong}
                className="text-zinc-300 hover:text-white transition-colors"
                title="Next Track"
              >
                <SkipForward className="w-5 h-5 fill-current" />
              </button>

              <button
                onClick={onToggleRepeat}
                className={`p-1.5 rounded-full transition-colors ${
                  isRepeat ? 'text-emerald-400' : 'text-zinc-500 hover:text-zinc-300'
                }`}
                title="Repeat Track"
              >
                <Repeat className="w-4 h-4" />
              </button>
            </div>

            {/* Progress Bar */}
            <div className="w-full flex items-center gap-2 text-xs font-mono text-zinc-400">
              <span className="w-10 text-right">{formatTime(currentTime)}</span>
              <div className="relative flex-1 flex items-center">
                <input
                  type="range"
                  min={0}
                  max={duration || currentSong.durationSeconds}
                  step={0.1}
                  value={currentTime}
                  onChange={handleSeek}
                  className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500 hover:accent-emerald-400 focus:outline-none"
                />
              </div>
              <span className="w-10 text-left">
                {formatTime(duration || currentSong.durationSeconds)}
              </span>
            </div>
          </div>

          {/* Right: Volume & Queue Toggle */}
          <div className="flex items-center justify-end gap-3 w-1/4">
            {/* Volume Control */}
            <div className="hidden md:flex items-center gap-2">
              <button
                onClick={() => setIsMuted(!isMuted)}
                className="text-zinc-400 hover:text-white transition-colors"
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4 text-rose-400" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-20 h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
            </div>

            {/* Queue Drawer Button */}
            <button
              onClick={() => setIsQueueOpen(!isQueueOpen)}
              className={`p-2 rounded-xl transition-all border ${
                isQueueOpen
                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
              }`}
              title="Current Playing Queue"
            >
              <ListMusic className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Queue Drawer Popover */}
      {isQueueOpen && (
        <div className="fixed bottom-20 right-4 sm:right-8 z-50 w-80 sm:w-96 bg-zinc-900/95 border border-zinc-800 rounded-3xl shadow-2xl backdrop-blur-2xl p-4 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800 mb-3">
            <div className="flex items-center gap-2">
              <ListMusic className="w-4 h-4 text-emerald-400" />
              <h3 className="font-bold text-white text-sm">Now Playing Queue</h3>
            </div>
            <button
              onClick={() => setIsQueueOpen(false)}
              className="text-zinc-400 hover:text-white p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="max-h-72 overflow-y-auto space-y-1.5 pr-1">
            {queue.map((song, idx) => {
              const isCurrent = idx === queueIndex;
              return (
                <div
                  key={`${song.id}-${idx}`}
                  onClick={() => onSelectQueueSong(idx)}
                  className={`flex items-center justify-between p-2 rounded-xl cursor-pointer transition-colors ${
                    isCurrent
                      ? 'bg-emerald-500/20 border border-emerald-500/30 text-emerald-300'
                      : 'hover:bg-zinc-800/60 text-zinc-300'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={song.coverUrl}
                      alt={song.title}
                      className="w-9 h-9 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{song.title}</p>
                      <p className="text-[11px] text-zinc-400 truncate">{song.artist}</p>
                    </div>
                  </div>

                  {isCurrent && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500 text-zinc-950">
                      Playing
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
};
