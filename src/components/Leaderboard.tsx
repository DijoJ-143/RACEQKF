"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Search, ChevronRight, Trash2 } from "lucide-react";
import { useRaceStore } from "@/store/raceStore";
import { Member } from "@/types";

export default function Leaderboard() {
  const { members, deleteMember } = useRaceStore();
  const [search, setSearch] = useState("");

  // Sort members by score descending
  const sortedMembers = [...members].sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    return a.id.localeCompare(b.id);
  });

  // Filter members based on search query
  const filteredMembers = sortedMembers.filter(
    (m) =>
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.id.toLowerCase().includes(search.toLowerCase())
  );

  // Find max score for relative progress bar scaling
  const maxScore = members.length > 0 ? Math.max(...members.map((m) => m.score)) : 10;
  const scaleMax = Math.max(maxScore, 20); // Scale up to at least 20 Kudos for visual padding

  const getRankBadge = (rank: number) => {
    if (rank === 1) return <span className="text-xl" title="First Place">🥇</span>;
    if (rank === 2) return <span className="text-xl" title="Second Place">🥈</span>;
    if (rank === 3) return <span className="text-xl" title="Third Place">🥉</span>;
    return (
      <span className="text-slate-400 font-bold text-sm w-6 text-center block">
        {rank}
      </span>
    );
  };

  return (
    <div id="leaderboard" className="glass-panel p-5 md:p-6 rounded-2xl flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-yellow-400">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Live Leaderboard</h3>
            <p className="text-xs text-slate-400">Dynamic ranking based on Kudos</p>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Filter teams..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-neon-blue focus:ring-1 focus:ring-neon-blue/30 transition-all"
          />
        </div>
      </div>

      {/* Leaderboard Table / List */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-2 min-h-60 max-h-[380px]">
        {filteredMembers.length === 0 ? (
          <div className="h-full flex items-center justify-center text-slate-500 text-sm italic">
            {search ? "No matches found." : "No runners in the race."}
          </div>
        ) : (
          <div className="space-y-2.5">
            <AnimatePresence initial={false}>
              {filteredMembers.map((member) => {
                // Find actual overall rank in sorted list (1-indexed)
                const rank = sortedMembers.findIndex((m) => m.id === member.id) + 1;
                const percentage = Math.min((member.score / scaleMax) * 100, 100);

                return (
                  <motion.div
                    key={member.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                    className="group glass-card p-3 md:p-4 rounded-xl flex items-center gap-3 border border-white/5 hover:border-white/10"
                  >
                    {/* Rank Badge */}
                    <div className="w-8 flex justify-center shrink-0">
                      {getRankBadge(rank)}
                    </div>

                    {/* Member Initials */}
                    <div className="w-8.5 h-8.5 rounded-lg bg-gradient-to-br from-neon-blue to-neon-purple text-slate-950 font-black text-sm flex items-center justify-center shadow-md shadow-neon-blue/10 shrink-0">
                      {member.id}
                    </div>

                    {/* Member Name & Progress Bar */}
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-white text-sm truncate group-hover:text-neon-blue transition-colors duration-200">
                          {member.name}
                        </span>
                        <div className="flex items-center gap-1">
                          <span className="font-extrabold text-neon-blue text-sm">
                            {member.score}
                          </span>
                          <span className="text-slate-500 text-xs font-semibold">Kudos</span>
                        </div>
                      </div>

                      {/* Progress Bar Container */}
                      <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden relative border border-white/5">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${percentage}%` }}
                          transition={{ type: "spring", stiffness: 80, damping: 15 }}
                          className="h-full rounded-full bg-gradient-to-r from-neon-blue via-violet-500 to-neon-purple shadow-sm shadow-neon-blue/50"
                        />
                      </div>
                    </div>

                    {/* Delete Member Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(`Are you sure you want to remove "${member.name}" from the race?`)) {
                          deleteMember(member.id);
                        }
                      }}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all cursor-pointer shrink-0"
                      title="Remove Runner"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    {/* Arrow hint */}
                    <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-neon-blue transition-colors shrink-0 hidden sm:block" />
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
