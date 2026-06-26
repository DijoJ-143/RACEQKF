"use client";

import { useForm } from "react-hook-form";
import { motion, AnimatePresence } from "framer-motion";
import { X, UserPlus } from "lucide-react";
import { useRaceStore } from "@/store/raceStore";

interface MemberFormInput {
  name: string;
}

interface MemberDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MemberDialog({ isOpen, onClose }: MemberDialogProps) {
  const addMember = useRaceStore((state) => state.addMember);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<MemberFormInput>();

  const onSubmit = (data: MemberFormInput) => {
    addMember(data.name);
    reset();
    onClose();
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
            className="relative w-full max-w-md glass-panel p-6 rounded-2xl border border-neon-blue/30 shadow-2xl z-10"
          >
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 rounded-xl bg-neon-blue/15 border border-neon-blue/40 text-neon-blue">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Add Team Member</h3>
                <p className="text-sm text-slate-400">Represented as a runner on the 3D track</p>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2">
                  Team or Member Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Screwfix, Bob Builder, Alice"
                  autoComplete="off"
                  {...register("name", {
                    required: "Team name is required",
                    minLength: { value: 2, message: "Name must be at least 2 characters" },
                    maxLength: { value: 25, message: "Name cannot exceed 25 characters" },
                  })}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-neon-blue focus:ring-1 focus:ring-neon-blue/50 transition-all font-medium"
                />
                {errors.name && (
                  <p className="mt-1.5 text-xs text-rose-400 font-medium">
                    {errors.name.message}
                  </p>
                )}
              </div>

              {/* Unique ID Rule note */}
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 text-xs text-slate-400 space-y-1">
                <span className="font-semibold text-slate-300">Identifier Rule:</span>
                <p>We automatically convert the first letter to uppercase (e.g. <code className="text-neon-blue">Screwfix</code> &rarr; <code className="text-neon-blue">S</code>). If taken, numbers are appended (e.g. <code className="text-neon-blue">S2</code>).</p>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 border border-white/10 text-slate-300 rounded-xl hover:bg-white/5 transition-all text-sm font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-gradient-to-r from-neon-blue to-neon-purple text-slate-950 font-bold rounded-xl hover:brightness-110 active:brightness-95 transition-all text-sm cursor-pointer shadow-lg shadow-neon-blue/20"
                >
                  Add Member
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
