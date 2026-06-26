import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Member, KudosLog, RaceStats } from "@/types";
import { generateUniqueId } from "@/utils/helpers";
import { playSound } from "@/utils/audio";

interface RaceState {
  members: Member[];
  logs: KudosLog[];
  undoStack: { members: Member[]; logs: KudosLog[] }[];
  isMuted: boolean;
  toast: { message: string; type: "success" | "error" | "info" } | null;
  
  // Actions
  addMember: (name: string) => void;
  addKudos: (input: string) => boolean;
  undo: () => void;
  resetRace: () => void;
  toggleMute: () => void;
  importData: (imported: { name: string; score: number }[]) => void;
  clearToast: () => void;
  setToast: (message: string, type: "success" | "error" | "info") => void;
  deleteMember: (id: string) => void;
}

// Recalculates lanes (0-indexed rank) based on sorted scores
const assignLanesByRank = (members: Member[]): Member[] => {
  // Sort members by score desc. If tie, keep current relative order or sort by ID
  const sorted = [...members].sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    return a.id.localeCompare(b.id);
  });

  // Assign lane based on sorted index
  return members.map((m) => {
    const rankIndex = sorted.findIndex((s) => s.id === m.id);
    return {
      ...m,
      lane: rankIndex,
    };
  });
};

export const useRaceStore = create<RaceState>()(
  persist(
    (set, get) => ({
      members: [
        { id: "B", name: "Bob Builder", score: 20, lane: 0, prevScore: 20 },
        { id: "S", name: "Screwfix Team", score: 18, lane: 1, prevScore: 18 },
        { id: "A", name: "Alice Adventurer", score: 15, lane: 2, prevScore: 15 },
      ],
      logs: [
        { id: "log-1", memberId: "B", memberName: "Bob Builder", amount: 5, timestamp: Date.now() - 3600000 },
        { id: "log-2", memberId: "S", memberName: "Screwfix Team", amount: 3, timestamp: Date.now() - 1800000 },
      ],
      undoStack: [],
      isMuted: false,
      toast: null,

      addMember: (name: string) => {
        const cleanedName = name.trim();
        if (!cleanedName) {
          set({ toast: { message: "Team Name cannot be empty!", type: "error" } });
          return;
        }

        const { members, isMuted } = get();
        const id = generateUniqueId(cleanedName, members);
        
        const newMember: Member = {
          id,
          name: cleanedName,
          score: 0,
          lane: members.length,
          prevScore: 0,
        };

        const updatedMembers = assignLanesByRank([...members, newMember]);
        
        playSound.click(isMuted);

        set({
          members: updatedMembers,
          toast: { message: `Added Member "${cleanedName}" with identifier: ${id}`, type: "success" },
        });
      },

      deleteMember: (id: string) => {
        const { members, logs, undoStack, isMuted } = get();
        
        const memberToDelete = members.find((m) => m.id === id);
        if (!memberToDelete) {
          set({ toast: { message: `Member with identifier "${id}" not found!`, type: "error" } });
          return;
        }

        // Save current state to undo stack
        const newUndoStack = [...undoStack, { members: JSON.parse(JSON.stringify(members)), logs: [...logs] }];

        // Remove member and their associated logs
        const updatedMembers = members.filter((m) => m.id !== id);
        const updatedLogs = logs.filter((l) => l.memberId !== id);

        // Recalculate lane assignments for remaining members
        const reorderedMembers = assignLanesByRank(updatedMembers);

        playSound.click(isMuted);

        set({
          members: reorderedMembers,
          logs: updatedLogs,
          undoStack: newUndoStack,
          toast: { message: `Deleted member "${memberToDelete.name}" (${id})`, type: "info" },
        });
      },

      addKudos: (input: string) => {
        const { members, logs, undoStack, isMuted } = get();
        
        // Clean input e.g. "S-2"
        const parts = input.split("-");
        if (parts.length !== 2) {
          set({ toast: { message: "Invalid format! Use [Identifier]-[Kudos] (e.g. S-2)", type: "error" } });
          return false;
        }

        const memberId = parts[0].trim().toUpperCase();
        const kudosVal = parseInt(parts[1].trim(), 10);

        // Validation
        const member = members.find((m) => m.id === memberId);
        if (!member) {
          set({ toast: { message: `Member with identifier "${memberId}" not found!`, type: "error" } });
          return false;
        }

        if (isNaN(kudosVal) || kudosVal < 1 || kudosVal > 9) {
          set({ toast: { message: "Kudos must be an integer between 1 and 9!", type: "error" } });
          return false;
        }

        // Push current state to undo stack
        const newUndoStack = [...undoStack, { members: JSON.parse(JSON.stringify(members)), logs: [...logs] }];

        // Check leader before update
        const oldLeader = [...members].sort((a, b) => b.score - a.score)[0];

        // Create update
        const updatedMembers = members.map((m) => {
          if (m.id === memberId) {
            return {
              ...m,
              prevScore: m.score,
              score: m.score + kudosVal,
            };
          }
          return {
            ...m,
            prevScore: m.score, // keep consistent
          };
        });

        // Recalculate lanes
        const reorderedMembers = assignLanesByRank(updatedMembers);

        // Check leader after update
        const newLeader = [...reorderedMembers].sort((a, b) => b.score - a.score)[0];

        // Trigger sounds
        if (oldLeader && newLeader && oldLeader.id !== newLeader.id && newLeader.score > 0) {
          playSound.leaderChange(isMuted);
          playSound.cheer(isMuted);
        } else {
          playSound.scoreUp(isMuted);
        }

        const newLog: KudosLog = {
          id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          memberId: member.id,
          memberName: member.name,
          amount: kudosVal,
          timestamp: Date.now(),
        };

        set({
          members: reorderedMembers,
          logs: [newLog, ...logs],
          undoStack: newUndoStack,
          toast: { message: `Awarded +${kudosVal} Kudos to ${member.name}!`, type: "success" },
        });

        // Trigger confetti in global state or trigger element event
        if (typeof window !== "undefined") {
          const event = new CustomEvent("kudos-added", { detail: { id: memberId, isLeader: oldLeader?.id !== newLeader?.id } });
          window.dispatchEvent(event);
        }

        return true;
      },

      undo: () => {
        const { undoStack, isMuted } = get();
        if (undoStack.length === 0) {
          set({ toast: { message: "Nothing to undo!", type: "info" } });
          return;
        }

        playSound.click(isMuted);
        const previousState = undoStack[undoStack.length - 1];
        const newUndoStack = undoStack.slice(0, -1);

        set({
          members: previousState.members,
          logs: previousState.logs,
          undoStack: newUndoStack,
          toast: { message: "Last Kudos action undone!", type: "info" },
        });
      },

      resetRace: () => {
        const { members, isMuted } = get();
        if (members.length === 0) return;

        playSound.click(isMuted);
        const resetMembers = members.map((m) => ({
          ...m,
          prevScore: 0,
          score: 0,
        }));

        set({
          members: assignLanesByRank(resetMembers),
          logs: [],
          undoStack: [],
          toast: { message: "Race reset! All scores are back to 0.", type: "info" },
        });
      },

      toggleMute: () => {
        const nextMute = !get().isMuted;
        set({ isMuted: nextMute });
        playSound.click(nextMute);
      },

      importData: (imported: { name: string; score: number }[]) => {
        const { isMuted } = get();
        playSound.click(isMuted);

        let tempMembers: Member[] = [];

        imported.forEach((item) => {
          const id = generateUniqueId(item.name, tempMembers);
          tempMembers.push({
            id,
            name: item.name,
            score: item.score,
            lane: tempMembers.length,
            prevScore: item.score,
          });
        });

        const finalMembers = assignLanesByRank(tempMembers);

        set({
          members: finalMembers,
          logs: [
            {
              id: `log-import-${Date.now()}`,
              memberId: "SYSTEM",
              memberName: "Data Import",
              amount: 0,
              timestamp: Date.now(),
            },
          ],
          undoStack: [], // clear undo for fresh import
          toast: { message: `Imported ${imported.length} members successfully!`, type: "success" },
        });
      },

      clearToast: () => set({ toast: null }),
      setToast: (message, type) => set({ toast: { message, type } }),
    }),
    {
      name: "race-queue-storage",
      partialize: (state) => ({
        members: state.members,
        logs: state.logs,
        isMuted: state.isMuted,
      }),
    }
  )
);
