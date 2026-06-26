"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Award, Keyboard, AlertCircle, CheckCircle, Info } from "lucide-react";
import Navbar from "@/components/Navbar";
import CanvasView from "@/components/CanvasView";
import Leaderboard from "@/components/Leaderboard";
import RecentKudos from "@/components/RecentKudos";
import MemberDialog from "@/components/MemberDialog";
import KudosDialog from "@/components/KudosDialog";
import { useRaceStore } from "@/store/raceStore";
import confetti from "canvas-confetti";

export default function Home() {
  const { toast, clearToast, undo, resetRace, toggleMute, members } = useRaceStore();
  const [isMemberOpen, setIsMemberOpen] = useState(false);
  const [isKudosOpen, setIsKudosOpen] = useState(false);
  const [showShortcutHelp, setShowShortcutHelp] = useState(false);

  // Auto-dismiss Toast
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        clearToast();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast, clearToast]);

  // Listen for Kudos events to trigger confetti if a new leader is crowned
  useEffect(() => {
    const handleLeaderConfetti = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail?.isLeader) {
        // Trigger sweet confetti burst
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
          colors: ["#00f0ff", "#d000ff", "#ff007f", "#eab308"],
        });
      }
    };

    window.addEventListener("kudos-added", handleLeaderConfetti);
    return () => window.removeEventListener("kudos-added", handleLeaderConfetti);
  }, []);

  // Keyboard Shortcuts Hook
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts if user is typing in inputs
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA"
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      switch (key) {
        case "a":
          e.preventDefault();
          setIsMemberOpen(true);
          break;
        case "k":
          e.preventDefault();
          setIsKudosOpen(true);
          break;
        case "u":
          e.preventDefault();
          undo();
          break;
        case "r":
          e.preventDefault();
          if (confirm("Are you sure you want to reset all scores to 0?")) {
            resetRace();
          }
          break;
        case "m":
          e.preventDefault();
          toggleMute();
          break;
        case "?":
          e.preventDefault();
          setShowShortcutHelp((prev) => !prev);
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [undo, resetRace, toggleMute]);

  return (
    <div className="flex-1 bg-cyber-dark min-h-screen relative flex flex-col overflow-hidden pb-12">
      {/* Dynamic Glowing Auras */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-neon-blue/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 translate-x-1/2 w-96 h-96 bg-neon-purple/10 rounded-full blur-3xl pointer-events-none" />

      {/* Grid overlay background */}
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />

      {/* Navbar */}
      <Navbar />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 w-full mt-6 space-y-8 flex-1 flex flex-col z-10">
        
        {/* Hero Section */}
        <section className="flex flex-col lg:flex-row items-center justify-between gap-6 py-4">
          <div className="space-y-4 max-w-xl text-center lg:text-left">
            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight"
            >
              Race Queue
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-slate-300 text-sm md:text-base leading-relaxed"
            >
              Watch your team's progress in real time through an animated 3D race. 
              Increase score and motivate teammates with Kudos!
            </motion.p>
            
            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2"
            >
              <button
                onClick={() => setIsMemberOpen(true)}
                className="px-5 py-3 rounded-xl bg-neon-blue/15 border border-neon-blue/40 text-neon-blue hover:bg-neon-blue/25 transition-all text-sm font-bold flex items-center gap-2 cursor-pointer shadow-lg shadow-neon-blue/5"
              >
                <Plus className="w-4 h-4" />
                <span>Add Member</span>
              </button>
              <button
                onClick={() => setIsKudosOpen(true)}
                disabled={members.length === 0}
                className={`px-5 py-3 rounded-xl transition-all text-sm font-bold flex items-center gap-2 cursor-pointer shadow-lg ${
                  members.length === 0
                    ? "bg-slate-800/40 text-slate-500 border border-slate-700/50 cursor-not-allowed shadow-none"
                    : "bg-gradient-to-r from-neon-purple to-neon-pink text-white hover:brightness-110 active:brightness-95 shadow-neon-purple/20"
                }`}
              >
                <Award className="w-4 h-4" />
                <span>Award Kudos</span>
              </button>
            </motion.div>
          </div>

          {/* Floating Keyboard Shortcuts Hint */}
          <div className="relative shrink-0">
            <button
              onClick={() => setShowShortcutHelp((p) => !p)}
              className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 text-slate-400 hover:text-white transition-all text-xs font-semibold flex items-center gap-2 cursor-pointer"
            >
              <Keyboard className="w-4 h-4" />
              <span>Keyboard Shortcuts</span>
            </button>
            
            <AnimatePresence>
              {showShortcutHelp && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  className="absolute right-0 lg:left-0 top-full mt-2 w-56 p-4 glass-panel rounded-xl border border-white/10 shadow-xl z-20 space-y-2 text-xs text-slate-300"
                >
                  <h5 className="font-bold text-white border-b border-white/5 pb-1.5 flex items-center gap-1.5">
                    <span>Quick Shortcuts</span>
                  </h5>
                  <div className="space-y-1.5">
                    <div className="flex justify-between"><kbd className="bg-white/15 px-1.5 py-0.5 rounded border border-white/10 font-bold font-mono">A</kbd> <span>Add Member</span></div>
                    <div className="flex justify-between"><kbd className="bg-white/15 px-1.5 py-0.5 rounded border border-white/10 font-bold font-mono">K</kbd> <span>Award Kudos</span></div>
                    <div className="flex justify-between"><kbd className="bg-white/15 px-1.5 py-0.5 rounded border border-white/10 font-bold font-mono">U</kbd> <span>Undo Kudos</span></div>
                    <div className="flex justify-between"><kbd className="bg-white/15 px-1.5 py-0.5 rounded border border-white/10 font-bold font-mono">R</kbd> <span>Reset Race</span></div>
                    <div className="flex justify-between"><kbd className="bg-white/15 px-1.5 py-0.5 rounded border border-white/10 font-bold font-mono">M</kbd> <span>Toggle Mute</span></div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* 3D Race Scene & Live Leaderboard Side by Side */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {/* 3D Canvas Container */}
          <div className="lg:col-span-2 min-h-[420px] h-[480px] lg:h-auto flex flex-col">
            <CanvasView />
          </div>

          {/* Leaderboard Table Container */}
          <div className="flex flex-col">
            <Leaderboard />
          </div>
        </section>

        {/* Recent Kudos Log and Statistics Panel */}
        <section>
          <RecentKudos />
        </section>

        {/* About Info Section (At bottom) */}
        <section id="about" className="glass-panel p-6 rounded-2xl border border-white/5 space-y-4">
          <h4 className="font-bold text-white text-lg flex items-center gap-2">
            <Info className="w-5 h-5 text-neon-blue" />
            <span>How does the Race Queue work?</span>
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-slate-400">
            <div className="space-y-1">
              <span className="font-bold text-slate-200">1. Register a Team</span>
              <p>Add a new team or runner to the system. The runner receives a unique single-letter tag based on the first character of its name.</p>
            </div>
            <div className="space-y-1">
              <span className="font-bold text-slate-200">2. Submit Kudos Commands</span>
              <p>Click "Award Kudos" and type the command e.g., <code className="text-neon-purple font-mono">S-5</code>. This adds 5 score units to runner S.</p>
            </div>
            <div className="space-y-1">
              <span className="font-bold text-slate-200">3. Live 3D Positioning</span>
              <p>Runners advance on the track in proportion to their Kudos. When a runner takes the lead, lanes swap and a crown is awarded!</p>
            </div>
          </div>
        </section>
      </main>

      {/* Global Glassmorphic Toast Notifications */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: -20, x: "-50%" }}
            className={`fixed top-6 left-1/2 transform -translate-x-1/2 px-5 py-3 rounded-2xl backdrop-blur-lg border shadow-xl flex items-center gap-3 z-50 min-w-[280px] max-w-sm ${
              toast.type === "success"
                ? "bg-emerald-950/80 border-emerald-500/40 text-emerald-300"
                : toast.type === "error"
                ? "bg-rose-950/80 border-rose-500/40 text-rose-300"
                : "bg-slate-900/80 border-white/10 text-slate-300"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle className="w-5 h-5 shrink-0 text-emerald-400" />
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
            )}
            <span className="text-sm font-semibold">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modals */}
      <MemberDialog isOpen={isMemberOpen} onClose={() => setIsMemberOpen(false)} />
      <KudosDialog isOpen={isKudosOpen} onClose={() => setIsKudosOpen(false)} />
    </div>
  );
}
