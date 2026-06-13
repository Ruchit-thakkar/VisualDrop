"use client";

import React from "react";
import { motion } from "framer-motion";

export default function ProgressBar({ progress }) {
  return (
    <div className="w-full space-y-2">
      {/* Label */}
      <div className="flex justify-between items-center text-xs text-slate-400 font-semibold uppercase tracking-wider">
        <span>Transfer Progress</span>
        <span className="font-mono text-sm text-blue-400 font-bold">{progress}%</span>
      </div>

      {/* Outer Track */}
      <div className="w-full bg-slate-950/70 h-4 rounded-full p-[3px] border border-white/5 shadow-inner overflow-hidden">
        {/* Animated Fill */}
        <motion.div
          className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 rounded-full shadow-[0_0_10px_#3B82F6] relative"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
          {/* Subtle moving diagonal stripes */}
          <div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(255,255,255,0.15)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.15)_50%,rgba(255,255,255,0.15)_75%,transparent_75%,transparent)] bg-[size:1rem_1rem] animate-[progress-bar-stripes_1s_linear_infinite]" />
        </motion.div>
      </div>

      <style jsx>{`
        @keyframes progress-bar-stripes {
          from { background-position: 1rem 0; }
          to { background-position: 0 0; }
        }
      `}</style>
    </div>
  );
}
