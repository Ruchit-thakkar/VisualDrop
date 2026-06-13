"use client";

import React, { useState, useEffect } from "react";
import { useStore } from "../../store/useStore.js";
import CameraScanner from "../../components/CameraScanner.jsx";
import FilePreview from "../../components/FilePreview.jsx";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Eye, ShieldAlert, KeyRound, Loader2, 
  RefreshCw, BarChart2, ShieldCheck, HelpCircle, AlertTriangle 
} from "lucide-react";

export default function ReceivePage() {
  const {
    progress,
    receiveFileInfo,
    receivedFrames,
    scanSpeed,
    estimatedTimeRemaining,
    isComplete,
    isReconstructing,
    error,
    statusMessage,
    reconstructAndFinalize,
    resetReceiver
  } = useStore();

  const [password, setPassword] = useState("");

  // Clean up receiver state on mount/unmount
  useEffect(() => {
    resetReceiver();
    return () => {
      resetReceiver();
    };
  }, [resetReceiver]);

  const handleManualDecrypt = async () => {
    if (!password) return;
    await reconstructAndFinalize(password);
  };

  // Compute missing frame count
  const totalFrames = receiveFileInfo ? receiveFileInfo.totalFrames : 0;
  const missingCount = totalFrames - receivedFrames.size;

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col justify-between overflow-hidden relative select-none">
      
      {/* Completed State View (Centered Success Screen) */}
      {isComplete ? (
        <div className="flex-grow flex items-center justify-center p-4">
          <FilePreview />
        </div>
      ) : (
        /* Active Scanner Fullscreen View */
        <div className="flex-grow flex flex-col justify-between relative h-full">
          
          {/* 90% CAMERA VIEWPORT AREA */}
          <div className="relative flex-grow h-[76vh] flex flex-col">
            <CameraScanner passwordInput={password} />

            {/* Glassmorphic Password Overlay Prompt (if stream is encrypted) */}
            {receiveFileInfo?.isEncrypted && (
              <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md z-30 flex items-center justify-center p-4">
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="glass max-w-sm w-full p-6 rounded-3xl border border-purple-500/20 space-y-4 shadow-2xl shadow-purple-500/5 text-center"
                >
                  <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mx-auto">
                    <KeyRound className="w-6 h-6 animate-pulse" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-md font-bold text-slate-100">AES-256 Decryption Required</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Enter the sender's secure transmission key. The file will automatically decrypt once scanning finishes.
                    </p>
                  </div>
                  
                  <div className="space-y-3">
                    <input
                      type="password"
                      placeholder="Enter decryption password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-slate-950/80 border border-white/10 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-xl py-2.5 px-4 text-xs text-slate-200 focus:outline-none transition-all text-center"
                    />

                    {/* Show Decrypt button if transfer completed but password was missing/wrong */}
                    {progress === 100 && (
                      <button
                        type="button"
                        onClick={handleManualDecrypt}
                        disabled={isReconstructing || !password}
                        className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-purple-600/20 transition-all flex items-center justify-center space-x-1"
                      >
                        {isReconstructing ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Decrypting...</span>
                          </>
                        ) : (
                          <span>Decrypt & Reconstruct</span>
                        )}
                      </button>
                    )}
                  </div>
                </motion.div>
              </div>
            )}

            {/* Web Worker Reconstruction Loading Screen */}
            {isReconstructing && (
              <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm z-30 flex flex-col items-center justify-center text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <Loader2 className="w-8 h-8 animate-spin" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-md font-bold text-slate-100">{statusMessage || "Processing file..."}</h4>
                  <p className="text-xs text-slate-500">Stitching chunks together in background worker thread...</p>
                </div>
              </div>
            )}
          </div>

          {/* 10% BOTTOM PANEL PROGRESS & METRICS */}
          <div className="h-[10vh] min-h-[80px] bg-slate-950/80 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex flex-col justify-center relative mt-4 z-20">
            
            {/* Realtime Stats Bar */}
            <div className="flex items-center justify-between text-xs font-semibold flex-wrap gap-2">
              <div className="flex items-center space-x-6">
                {/* Chunks Scanned */}
                <div className="flex flex-col">
                  <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">Frames</span>
                  <span className="text-sm font-bold text-slate-200 mt-0.5">
                    {receivedFrames.size} <span className="text-slate-500 font-normal">/ {totalFrames || "-"}</span>
                  </span>
                </div>

                {/* Scan Speed */}
                <div className="flex flex-col">
                  <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">Speed</span>
                  <span className="text-sm font-bold text-slate-200 mt-0.5">
                    {scanSpeed > 0 ? `${scanSpeed} fps` : "0 fps"}
                  </span>
                </div>

                {/* Missing count */}
                {totalFrames > 0 && missingCount > 0 && (
                  <div className="flex flex-col">
                    <span className="text-[9px] text-amber-500 uppercase font-bold tracking-wider">Missing</span>
                    <span className="text-sm font-bold text-amber-400 mt-0.5">
                      {missingCount} <span className="text-[10px] text-slate-500 font-normal">frames</span>
                    </span>
                  </div>
                )}
              </div>

              {/* Status Message & Percentage */}
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <span className="rounded-full bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-bold text-blue-400 border border-blue-500/20">
                    {error ? "Error" : statusMessage || "Awaiting Stream"}
                  </span>
                </div>
                <span className="text-base font-extrabold text-blue-400 font-mono tracking-tight">
                  {progress}%
                </span>
              </div>
            </div>

            {/* Neon Progress Bar Line at Bottom */}
            <div className="mt-2 w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-white/5 shadow-inner">
              <div 
                className="bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 h-full rounded-full transition-all duration-300 shadow-[0_0_8px_#3B82F6]"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
