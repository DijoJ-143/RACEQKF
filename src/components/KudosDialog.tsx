"use client";

import { useForm } from "react-hook-form";
import { motion, AnimatePresence } from "framer-motion";
import { X, Award, Info } from "lucide-react";
import { useRaceStore } from "@/store/raceStore";

interface KudosFormInput {
  kudosString: string;
}

interface KudosDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function KudosDialog({ isOpen, onClose }: KudosDialogProps) {
  const { addKudos, members } = useRaceStore();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<KudosFormInput>();

  const onSubmit = (data: KudosFormInput) => {
    const success = addKudos(data.kudosString);
    if (success) {
      reset();
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: "spring", duration: 0.4 }}
            className="relative w-full max-w-md glass-panel p-6 rounded-2xl border border-neon-purple/30 shadow-2xl z-10"
          >
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="flex items-center gap-3 mb-5">
              <div className="p-2.5 rounded-xl bg-neon-purple/15 border border-neon-purple/40 text-neon-purple">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Award Kudos</h3>
                <p className="text-sm text-slate-400">Boost a runner's speed and position</p>
              </div>
            </div>

            {/* Helper listing existing runners */}
            <div className="mb-4">
              <span className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">
                Current Runners
              </span>
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-2 bg-white/5 border border-white/5 rounded-xl">
                {members.length === 0 ? (
                  <span className="text-xs text-slate-500 italic px-2 py-1">No runners yet. Add some first!</span>
                ) : (
                  members.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center gap-1.5 px-2 py-1 rounded bg-white/5 border border-white/5 text-xs text-slate-300"
                    >
                      <span className="font-bold text-neon-blue">{m.id}</span>
                      <span className="text-slate-400 max-w-16 truncate" title={m.name}>{m.name}</span>
                      <span className="bg-white/10 px-1 rounded text-[10px]">{m.score}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2 flex items-center gap-1">
                  Kudos Command
                </label>
                <input
                  type="text"
                  placeholder="e.g. S-3, B-5"
                  autoFocus
                  autoComplete="off"
                  {...register("kudosString", {
                    required: "Command is required",
                    pattern: {
                      value: /^[A-Z0-9]+-[1-9]$/i,
                      message: "Format must be [Identifier]-[Kudos 1-9], e.g. S-5",
                    },
                  })}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-neon-purple focus:ring-1 focus:ring-neon-purple/50 transition-all font-mono font-medium tracking-wide uppercase"
                />
                {errors.kudosString && (
                  <p className="mt-1.5 text-xs text-rose-400 font-medium">
                    {errors.kudosString.message}
                  </p>
                )}
              </div>

              {/* Info panel */}
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 text-xs text-slate-400 flex items-start gap-2.5">
                <Info className="w-4 h-4 text-neon-purple shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-semibold text-slate-300">Rules & Syntax:</span>
                  <p>Type the identifier, a hyphen (<code className="text-slate-300">-</code>), and the kudos points (1 to 9). </p>
                  <p>Example: <code className="text-neon-purple">B-5</code> gives 5 Kudos points to Bob Builder (B).</p>
                </div>
              </div>

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 border border-white/10 text-slate-300 rounded-xl hover:bg-white/5 transition-all text-sm font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={members.length === 0}
                  className={`flex-1 py-3 font-bold rounded-xl transition-all text-sm cursor-pointer shadow-lg ${
                    members.length === 0
                      ? "bg-slate-800 text-slate-500 border border-slate-700/50 cursor-not-allowed"
                      : "bg-gradient-to-r from-neon-purple to-neon-pink text-white hover:brightness-110 active:brightness-95 shadow-neon-purple/20"
                  }`}
                >
                  Submit Kudos
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
