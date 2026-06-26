"use client";

import React, { useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Undo2,
  RotateCcw,
  Download,
  Upload,
  Trophy,
  Users,
  Award,
  TrendingUp,
  FileText,
  Clock,
} from "lucide-react";
import { useRaceStore } from "@/store/raceStore";
import { exportToCSV, parseCSV } from "@/utils/helpers";

export default function RecentKudos() {
  const {
    members,
    logs,
    undoStack,
    undo,
    resetRace,
    importData,
    setToast,
  } = useRaceStore();

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Derive Statistics
  const totalMembers = members.length;
  const totalKudos = members.reduce((sum, m) => sum + m.score, 0);
  const highestScore = members.length > 0 ? Math.max(...members.map((m) => m.score)) : 0;
  
  // Find current leader (highest score > 0)
  const leaderObj = [...members].sort((a, b) => b.score - a.score)[0];
  const currentLeader = leaderObj && leaderObj.score > 0 ? leaderObj.name : "No Leader Yet";
  
  const averageKudos =
    totalMembers > 0 ? parseFloat((totalKudos / totalMembers).toFixed(1)) : 0;

  const handleExport = () => {
    if (members.length === 0) {
      setToast("No data to export!", "error");
      return;
    }
    exportToCSV(members);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const text = evt.target?.result as string;
        const parsed = parseCSV(text);
        if (parsed.length === 0) {
          setToast("No valid columns found! Make sure to have columns for Name and Score.", "error");
          return;
        }
        importData(parsed);
      } catch (err) {
        setToast("Error reading file!", "error");
      }
    };
    reader.readAsText(file);
    // Reset file input so same file can be uploaded again
    e.target.value = "";
  };

  return (
    <div className="space-y-6">
      {/* 5 Stats Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 md:gap-4">
        {/* Total Members */}
        <div className="glass-card p-4 rounded-2xl flex flex-col justify-between relative overflow-hidden">
          <div className="flex justify-between items-center text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Members</span>
            <Users className="w-4 h-4 text-neon-blue" />
          </div>
          <div>
            <span className="text-2xl md:text-3xl font-extrabold text-white">{totalMembers}</span>
          </div>
          <div className="absolute right-0 bottom-0 w-16 h-16 bg-neon-blue/5 rounded-full blur-xl pointer-events-none" />
        </div>

        {/* Total Kudos */}
        <div className="glass-card p-4 rounded-2xl flex flex-col justify-between relative overflow-hidden">
          <div className="flex justify-between items-center text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Kudos</span>
            <Award className="w-4 h-4 text-neon-purple" />
          </div>
          <div>
            <span className="text-2xl md:text-3xl font-extrabold text-white">{totalKudos}</span>
          </div>
          <div className="absolute right-0 bottom-0 w-16 h-16 bg-neon-purple/5 rounded-full blur-xl pointer-events-none" />
        </div>

        {/* Current Leader */}
        <div className="glass-card p-4 rounded-2xl col-span-2 lg:col-span-1 flex flex-col justify-between relative overflow-hidden">
          <div className="flex justify-between items-center text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Leader</span>
            <Trophy className="w-4 h-4 text-yellow-400" />
          </div>
          <div>
            <span className="text-lg md:text-xl font-extrabold text-white truncate block max-w-full" title={currentLeader}>
              {currentLeader}
            </span>
          </div>
          <div className="absolute right-0 bottom-0 w-16 h-16 bg-yellow-500/5 rounded-full blur-xl pointer-events-none" />
        </div>

        {/* Average Kudos */}
        <div className="glass-card p-4 rounded-2xl flex flex-col justify-between relative overflow-hidden">
          <div className="flex justify-between items-center text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Avg Kudos</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <span className="text-2xl md:text-3xl font-extrabold text-white">{averageKudos}</span>
          </div>
          <div className="absolute right-0 bottom-0 w-16 h-16 bg-emerald-400/5 rounded-full blur-xl pointer-events-none" />
        </div>

        {/* Highest Score */}
        <div className="glass-card p-4 rounded-2xl flex flex-col justify-between relative overflow-hidden">
          <div className="flex justify-between items-center text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">High Score</span>
            <Trophy className="w-4 h-4 text-neon-pink" />
          </div>
          <div>
            <span className="text-2xl md:text-3xl font-extrabold text-white">{highestScore}</span>
          </div>
          <div className="absolute right-0 bottom-0 w-16 h-16 bg-neon-pink/5 rounded-full blur-xl pointer-events-none" />
        </div>
      </div>

      {/* Main Panel: Activity Log & Admin Tools */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left/Middle: Recent Kudos Log */}
        <div className="md:col-span-2 glass-panel p-5 rounded-2xl flex flex-col h-80">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-4.5 h-4.5 text-neon-purple" />
            <h4 className="font-bold text-white text-base">Recent Kudos Feed</h4>
          </div>

          <div className="flex-1 overflow-y-auto pr-1 space-y-2">
            <AnimatePresence initial={false}>
              {logs.length === 0 ? (
                <div className="h-full flex items-center justify-center text-slate-500 text-sm italic">
                  No Kudos awarded yet. Award some Kudos to start the race!
                </div>
              ) : (
                logs.map((log) => (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 text-sm hover:border-white/10 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-neon-purple/20 border border-neon-purple/40 text-neon-purple font-extrabold text-xs flex items-center justify-center">
                        {log.memberId}
                      </div>
                      <div>
                        <span className="font-semibold text-slate-200">{log.memberName}</span>{" "}
                        <span className="text-slate-400">received</span>{" "}
                        <span className="font-extrabold text-neon-pink">+{log.amount} Kudos</span>
                      </div>
                    </div>
                    <span className="text-xs text-slate-500 font-medium">
                      {new Date(log.timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })}
                    </span>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right: Quick Admin / Backup Tools */}
        <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-white text-base mb-4 flex items-center gap-2">
              <FileText className="w-4.5 h-4.5 text-neon-blue" />
              <span>Control Deck</span>
            </h4>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              Manage the active race state. You can export/import leaderboard states, revert the last kudos, or reset the scoreboard.
            </p>
          </div>

          <div className="space-y-2">
            {/* Undo */}
            <button
              onClick={undo}
              disabled={undoStack.length === 0}
              className={`w-full py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold transition-all border cursor-pointer ${
                undoStack.length === 0
                  ? "bg-slate-900 border-white/5 text-slate-600 cursor-not-allowed"
                  : "bg-white/5 border-white/10 hover:border-neon-purple/50 text-slate-300 hover:text-neon-purple"
              }`}
            >
              <Undo2 className="w-4 h-4" />
              <span>Undo Last Kudos</span>
            </button>

            {/* Export */}
            <button
              onClick={handleExport}
              className="w-full py-2.5 px-4 rounded-xl bg-white/5 border border-white/10 hover:border-neon-blue/50 text-slate-300 hover:text-neon-blue flex items-center justify-center gap-2 text-sm font-semibold transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>

            {/* Import */}
            <button
              onClick={handleImportClick}
              className="w-full py-2.5 px-4 rounded-xl bg-white/5 border border-white/10 hover:border-neon-blue/50 text-slate-300 hover:text-neon-blue flex items-center justify-center gap-2 text-sm font-semibold transition-all cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Import CSV</span>
            </button>
            <input
              type="file"
              accept=".csv"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
            />

            {/* Reset */}
            <button
              onClick={() => {
                if (confirm("Are you sure you want to reset all scores to 0?")) {
                  resetRace();
                }
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-rose-500/10 border border-rose-500/20 hover:border-rose-500/50 text-rose-400 hover:bg-rose-500/20 flex items-center justify-center gap-2 text-sm font-semibold transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Race</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
