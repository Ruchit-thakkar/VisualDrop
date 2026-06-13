"use client";

import React from "react";
import { useStore } from "../store/useStore.js";
import { 
  BarChart3, RefreshCcw, Gauge, Clock, 
  HelpCircle, AlertCircle, CheckCircle 
} from "lucide-react";

export default function TransferStats() {
  const {
    receiveFileInfo,
    receivedFrames,
    scanSpeed,
    estimatedTimeRemaining,
    isComplete
  } = useStore();

  if (!receiveFileInfo) {
    return (
      <div className="glass rounded-2xl p-6 flex flex-col items-center justify-center text-center h-[180px] text-slate-500">
        <HelpCircle className="w-8 h-8 text-slate-600 mb-2 animate-bounce" />
        <p className="text-xs">Awaiting transmission session...</p>
        <p className="text-[10px] text-slate-600 mt-1 max-w-[200px]">
          Point the camera at an active VisualDrop QR sequence to begin.
        </p>
      </div>
    );
  }

  const total = receiveFileInfo.totalFrames;
  const receivedCount = receivedFrames.size;

  // Calculate missing frames
  const missing = [];
  for (let i = 1; i <= total; i++) {
    if (!receivedFrames.has(i)) {
      missing.push(i);
    }
  }

  // Helper to format missing frames cleanly: e.g. "5, 6, 8-12, 15"
  const formatMissingFrames = (arr) => {
    if (arr.length === 0) return "None";
    if (arr.length > 15) {
      return `${arr.slice(0, 10).join(", ")} ... and ${arr.length - 10} more`;
    }
    return arr.join(", ");
  };

  return (
    <div className="glass rounded-2xl p-6 flex flex-col space-y-4">
      {/* Header */}
      <div className="flex items-center space-x-2 border-b border-white/5 pb-3">
        <BarChart3 className="w-5 h-5 text-blue-400" />
        <h3 className="text-lg font-semibold text-slate-100">Transfer Statistics</h3>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-2 gap-4">
        {/* Chunks Count */}
        <div className="bg-slate-950/40 p-3.5 rounded-xl border border-white/5 flex flex-col">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
            Chunks Received
          </span>
          <span className="text-xl font-bold text-slate-200 mt-1 flex items-baseline">
            {receivedCount}
            <span className="text-xs text-slate-500 font-normal ml-1">/ {total}</span>
          </span>
        </div>

        {/* Scan Speed */}
        <div className="bg-slate-950/40 p-3.5 rounded-xl border border-white/5 flex flex-col">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
            Scanning Speed
          </span>
          <span className="text-xl font-bold text-slate-200 mt-1 flex items-baseline">
            {scanSpeed}
            <span className="text-xs text-slate-500 font-normal ml-1">fps</span>
          </span>
        </div>

        {/* ETA */}
        <div className="bg-slate-950/40 p-3.5 rounded-xl border border-white/5 flex flex-col">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
            Est. Time Left
          </span>
          <span className="text-xl font-bold text-slate-200 mt-1">
            {isComplete ? (
              <span className="text-emerald-400 text-sm font-semibold flex items-center">
                <CheckCircle className="w-3.5 h-3.5 mr-1" /> Done
              </span>
            ) : estimatedTimeRemaining !== null ? (
              `${estimatedTimeRemaining}s`
            ) : (
              "-"
            )}
          </span>
        </div>

        {/* File Size */}
        <div className="bg-slate-950/40 p-3.5 rounded-xl border border-white/5 flex flex-col">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
            Target Size
          </span>
          <span className="text-xl font-bold text-slate-200 mt-1 text-ellipsis overflow-hidden whitespace-nowrap">
            {receiveFileInfo.fileSize > 0
              ? (receiveFileInfo.fileSize / 1024).toFixed(1) + " KB"
              : "Analyzing..."}
          </span>
        </div>
      </div>

      {/* Missing Frames Log */}
      {!isComplete && missing.length > 0 && (
        <div className="bg-amber-500/5 border border-amber-500/10 p-3 rounded-xl flex flex-col space-y-1">
          <span className="text-[10px] text-amber-500 font-semibold uppercase tracking-wider flex items-center">
            <AlertCircle className="w-3.5 h-3.5 mr-1" />
            Waiting for frames ({missing.length})
          </span>
          <p className="text-xs font-mono text-slate-400 truncate">
            {formatMissingFrames(missing)}
          </p>
        </div>
      )}
    </div>
  );
}
