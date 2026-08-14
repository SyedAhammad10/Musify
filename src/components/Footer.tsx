import React from 'react';
import { Music, Heart, Globe, Twitter, Instagram, Youtube, Radio, ShieldCheck } from 'lucide-react';

interface FooterProps {
  onNavClick: (sectionId: string) => void;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavClick, onOpenAdmin }) => {
  return (
    <footer className="bg-zinc-950 border-t border-zinc-800/80 pt-12 pb-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 mb-10">
        {/* Brand column */}
        <div className="md:col-span-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Music className="w-5 h-5 text-zinc-950 font-bold" />
            </div>
            <span className="text-2xl font-bold text-white tracking-tight">Musify</span>
          </div>

          <p className="text-sm text-zinc-400 max-w-sm leading-relaxed">
            The premier music destination for Bollywood (Hindi film hits), Tollywood (Telugu chartbusters), and global English music lovers. Enjoy seamless audio playback and custom playlist generation.
          </p>

          <div className="flex items-center gap-3 text-zinc-400 pt-2">
            <a href="#" className="w-9 h-9 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center hover:text-emerald-400 hover:border-emerald-500/40 transition-colors">
              <Twitter className="w-4 h-4" />
            </a>
            <a href="#" className="w-9 h-9 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center hover:text-emerald-400 hover:border-emerald-500/40 transition-colors">
              <Instagram className="w-4 h-4" />
            </a>
            <a href="#" className="w-9 h-9 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center hover:text-emerald-400 hover:border-emerald-500/40 transition-colors">
              <Youtube className="w-4 h-4" />
            </a>
            <a href="#" className="w-9 h-9 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center hover:text-emerald-400 hover:border-emerald-500/40 transition-colors">
              <Radio className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Navigation Quick Links */}
        <div className="md:col-span-2 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-white">Explore Music</h4>
          <ul className="space-y-2 text-sm text-zinc-400">
            <li>
              <button onClick={() => onNavClick('bollywood')} className="hover:text-emerald-400 transition-colors">
                Bollywood Songs
              </button>
            </li>
            <li>
              <button onClick={() => onNavClick('tollywood')} className="hover:text-emerald-400 transition-colors">
                Tollywood Songs
              </button>
            </li>
            <li>
              <button onClick={() => onNavClick('playlists-tab')} className="hover:text-emerald-400 transition-colors">
                Language Playlists
              </button>
            </li>
            <li>
              <button onClick={() => onNavClick('my-playlists')} className="hover:text-emerald-400 transition-colors">
                My Playlists
              </button>
            </li>
          </ul>
        </div>

        {/* Platform Links */}
        <div className="md:col-span-2 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-white">Company & Legal</h4>
          <ul className="space-y-2 text-sm text-zinc-400">
            <li><a href="#" className="hover:text-emerald-400 transition-colors">About Musify</a></li>
            <li><a href="#" className="hover:text-emerald-400 transition-colors">Support & FAQ</a></li>
            <li><a href="#" className="hover:text-emerald-400 transition-colors">Terms of Service</a></li>
            <li><a href="#" className="hover:text-emerald-400 transition-colors">Privacy Policy</a></li>
            <li className="pt-1">
              <button
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 text-xs text-amber-400/90 hover:text-amber-300 font-semibold transition-colors bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 px-2.5 py-1 rounded-md"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin Portal</span>
              </button>
            </li>
          </ul>
        </div>

        {/* Language & Regional */}
        <div className="md:col-span-3 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-white">Supported Languages</h4>
          <div className="flex flex-wrap gap-2 pt-1">
            <span className="px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-xs font-semibold text-emerald-400">
              Hindi (हिंदी)
            </span>
            <span className="px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-xs font-semibold text-emerald-400">
              Telugu (తెలుగు)
            </span>
            <span className="px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-xs font-semibold text-emerald-400">
              English
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-6 border-t border-zinc-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
        <p>© {new Date().getFullYear()} Musify Streaming. All rights reserved.</p>
        <p className="flex items-center gap-1">
          Made with <Heart className="w-3.5 h-3.5 text-rose-500 fill-current" /> for Bollywood & Tollywood Music Lovers worldwide
        </p>
      </div>
    </footer>
  );
};
