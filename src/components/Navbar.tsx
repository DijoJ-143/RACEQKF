"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Volume2, VolumeX, Sparkles } from "lucide-react";
import { useRaceStore } from "@/store/raceStore";

export default function Navbar() {
  const { isMuted, toggleMute } = useRaceStore();

  return (
    <motion.header
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="sticky top-0 z-50 w-full glass-panel border-b border-white/5 px-4 md:px-8 py-3 flex items-center justify-between"
    >
      <div className="flex items-center gap-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <span className="text-2xl animate-pulse">🏁</span>
          <span className="font-extrabold text-xl bg-gradient-to-r from-neon-blue via-violet-400 to-neon-purple bg-clip-text text-transparent group-hover:from-neon-purple group-hover:to-neon-blue transition-all duration-500">
            Race Queue
          </span>
        </Link>

        {/* Navigation */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
          <Link href="/" className="hover:text-neon-blue transition-colors duration-200 flex items-center gap-1">
            Home
          </Link>
          <a href="#leaderboard" className="hover:text-neon-blue transition-colors duration-200">
            Leaderboard
          </a>
          <a href="#about" className="hover:text-neon-blue transition-colors duration-200">
            About
          </a>
        </nav>
      </div>

      {/* Right Side Options */}
      <div className="flex items-center gap-4">
        {/* Premium badge */}
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-neon-blue/10 border border-neon-blue/30 text-neon-blue animate-pulse-glow">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Realtime 3D</span>
        </div>

        {/* Mute Button */}
        <button
          onClick={toggleMute}
          className="p-2 rounded-lg bg-white/5 border border-white/10 hover:border-neon-blue/40 text-slate-300 hover:text-neon-blue transition-all cursor-pointer"
          title={isMuted ? "Unmute sounds" : "Mute sounds"}
        >
          {isMuted ? <VolumeX className="w-5 h-5 text-rose-500" /> : <Volume2 className="w-5 h-5 text-emerald-400" />}
        </button>

        {/* GitHub Link */}
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 rounded-lg bg-white/5 border border-white/10 hover:border-neon-purple/40 text-slate-300 hover:text-neon-purple transition-all cursor-pointer"
          title="GitHub Repository"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
            <path d="M9 18c-4.51 2-5-2-7-2" />
          </svg>
        </a>
      </div>
    </motion.header>
  );
}
