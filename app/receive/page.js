"use client";

import React, { useState, useEffect } from "react";
import { useStore } from "../../store/useStore.js";
import CameraScanner from "../../components/CameraScanner.jsx";
import ProgressBar from "../../components/ProgressBar.jsx";
import TransferStats from "../../components/TransferStats.jsx";
import FilePreview from "../../components/FilePreview.jsx";
import { Eye, ShieldAlert, KeyRound, Loader2, RefreshCw } from "lucide-react";

export default function ReceivePage() {
  const {
    progress,
    receiveFileInfo,
    isComplete,
    isReconstructing,
    error,
    reconstructAndFinalize,
    resetReceiver
  } = useStore();

  const [password, setPassword] = useState("");

  // Clean up receiver state on mount to ensure a fresh session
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

  return (
    <div className="py-8 space-y-8 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 pb-4">
        <div className="flex flex-col space-y-2">
          <h1 className="text-3xl font-extrabold text-white flex items-center space-x-2">
            <Eye className="w-8 h-8 text-blue-500" />
            <span>Receive File or Text</span>
          </h1>
          <p className="text-slate-400 text-sm max-w-xl">
            Point your camera at a VisualDrop QR stream. Chunks are scanned and assembled automatically.
          </p>
        </div>
        
        {/* Reset / Scan Another button */}
        {(receiveFileInfo || isComplete) && (
          <button
            type="button"
            onClick={() => {
              setPassword("");
              resetReceiver();
            }}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-white/10 text-xs font-semibold flex items-center space-x-1.5 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Scanner</span>
          </button>
        )}
      </div>

      {/* Main Adaptive Layout */}
      {isComplete ? (
        // Completed State: Centered Preview Box
        <div className="flex items-center justify-center py-12">
          <FilePreview />
        </div>
      ) : (
        // Active Scanning State: Two Columns Grid
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Column 1: Live Webcam Scanner viewport (7 Cols) */}
          <div className="lg:col-span-7">
            <CameraScanner passwordInput={password} />
          </div>

          {/* Column 2: Progress, Stats & Password fields (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Show progress bar once session has started */}
            {receiveFileInfo && (
              <div className="glass rounded-2xl p-6">
                <ProgressBar progress={progress} />
              </div>
            )}

            {/* Transfer Stats Panel */}
            <TransferStats />

            {/* Encryption password dialog box */}
            {receiveFileInfo?.isEncrypted && (
              <div className="glass rounded-2xl p-6 border border-purple-500/20 space-y-4 animate-in slide-in-from-bottom duration-300">
                <div className="flex items-center space-x-2 border-b border-white/5 pb-2">
                  <ShieldAlert className="w-4 h-4 text-purple-400" />
                  <h4 className="text-sm font-semibold text-slate-200">Encrypted Stream Detected</h4>
                </div>
                <p className="text-xs text-slate-400 leading-normal">
                  The sender has encrypted this sequence. Enter the secret password to decrypt the file upon final assembly.
                </p>
                <div className="space-y-3">
                  <div className="relative">
                    <input
                      type="password"
                      placeholder="Enter decryption password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-slate-950/60 border border-white/10 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-xl py-2 px-3 pl-9 text-xs text-slate-200 focus:outline-none transition-all"
                    />
                    <KeyRound className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  </div>
                  
                  {/* Manual Decrypt Button (if scan completes before password input or on error) */}
                  {progress === 100 && (
                    <button
                      type="button"
                      onClick={handleManualDecrypt}
                      disabled={isReconstructing || !password}
                      className="w-full py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-purple-600/20 transition-all flex items-center justify-center space-x-1"
                    >
                      {isReconstructing ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                          <span>Decrypting...</span>
                        </>
                      ) : (
                        <span>Decrypt & Save File</span>
                      )}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Reconstruction Loading Screen */}
            {isReconstructing && (
              <div className="glass rounded-2xl p-6 border border-emerald-500/20 flex flex-col items-center justify-center text-center space-y-3">
                <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
                <h4 className="text-sm font-semibold text-slate-200">Reconstructing File</h4>
                <p className="text-xs text-slate-500">
                  Validating checksums, merging frames, and decoding payload...
                </p>
              </div>
            )}

            {/* General Scan Warnings/Errors (e.g. Decryption errors) */}
            {error && !isReconstructing && (
              <div className="glass rounded-2xl p-6 border border-red-500/20 bg-red-500/5 space-y-2">
                <h4 className="text-sm font-semibold text-red-400">Transfer Alert</h4>
                <p className="text-xs text-slate-400 leading-normal">{error}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
