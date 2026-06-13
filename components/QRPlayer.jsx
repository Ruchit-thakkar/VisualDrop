"use client";

import React, { useEffect, useState, useRef } from "react";
import { useStore } from "../store/useStore.js";
import QRCode from "qrcode";
import { 
  Play, Pause, RotateCcw, AlertCircle, 
  Info, ShieldCheck, Cpu 
} from "lucide-react";

export default function QRPlayer() {
  const {
    sessionId,
    currentFrame,
    totalFrames,
    fileInfo,
    qrFrames,
    playState,
    frameSpeed,
    qrSize,
    startPlaying,
    pausePlaying,
    resumePlaying,
    restartPlaying,
    nextFrame,
    setFrame
  } = useStore();

  const [qrSrc, setQrSrc] = useState("");
  const [generationError, setGenerationError] = useState("");
  const timerRef = useRef(null);

  // Playback timer loop
  useEffect(() => {
    if (playState === "playing" && qrFrames.length > 0) {
      timerRef.current = setInterval(() => {
        nextFrame();
      }, frameSpeed);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [playState, qrFrames, frameSpeed, nextFrame]);

  // Generate QR Code URL from current frame content
  useEffect(() => {
    if (qrFrames.length > 0 && qrFrames[currentFrame]) {
      QRCode.toDataURL(
        qrFrames[currentFrame],
        {
          width: qrSize,
          margin: 2,
          errorCorrectionLevel: "M", // medium level recovery
          color: {
            dark: "#0F172A", // Slate 900
            light: "#F8FAFC" // Slate 50
          }
        },
        (err, url) => {
          if (err) {
            console.error("QR Code generation error:", err);
            setGenerationError("Could not generate QR Code.");
          } else {
            setQrSrc(url);
            setGenerationError("");
          }
        }
      );
    }
  }, [qrFrames, currentFrame, qrSize]);

  if (qrFrames.length === 0) {
    return (
      <div className="glass rounded-2xl p-8 flex flex-col items-center justify-center text-center h-[400px]">
        <AlertCircle className="w-12 h-12 text-slate-500 mb-4 animate-pulse" />
        <h4 className="text-slate-300 font-semibold text-lg">No Active Transfer</h4>
        <p className="text-sm text-slate-500 max-w-sm mt-2">
          Upload a file or enter text, then click "Generate QR Sequence" to start the player.
        </p>
      </div>
    );
  }

  const isMetadata = currentFrame === 0;
  const progressRatio = totalFrames > 0 ? (currentFrame / (qrFrames.length - 1)) * 100 : 0;

  // Format transmission speed estimate
  // Approximate bytes per second
  const getSpeedKbps = () => {
    if (!fileInfo) return 0;
    // Speed is: (chunkSize bytes) / (frameSpeed ms) * 1000
    // We can estimate based on actual size and speed settings.
    const averageChunkSize = fileInfo.size / totalFrames;
    const bytesPerSecond = (averageChunkSize / frameSpeed) * 1000;
    return (bytesPerSecond / 1024).toFixed(1);
  };

  const getEstimatedRemainingTime = () => {
    if (playState !== "playing" || currentFrame === 0) return "-";
    const remainingFrames = qrFrames.length - currentFrame;
    const msRemaining = remainingFrames * frameSpeed;
    return Math.round(msRemaining / 1000) + "s";
  };

  return (
    <div className="glass rounded-2xl p-6 flex flex-col items-center space-y-6">
      {/* Player header */}
      <div className="w-full flex justify-between items-center border-b border-white/5 pb-3">
        <div className="flex items-center space-x-2">
          <Cpu className="w-4 h-4 text-purple-400" />
          <span className="text-xs font-semibold text-slate-300">Session: {sessionId}</span>
        </div>
        <div className="flex items-center space-x-2 text-xs font-medium">
          {fileInfo?.isCompressed && (
            <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-emerald-400 border border-emerald-500/20">
              Compressed
            </span>
          )}
          {fileInfo?.isEncrypted && (
            <span className="rounded-full bg-purple-500/10 px-2.5 py-0.5 text-purple-400 border border-purple-500/20 flex items-center">
              <ShieldCheck className="w-3 h-3 mr-1" /> Encrypted
            </span>
          )}
        </div>
      </div>

      {/* Large Animated QR Code Frame Container */}
      <div 
        className="relative bg-white p-4 rounded-2xl flex items-center justify-center border border-white/10 shadow-2xl transition-all duration-300 w-full aspect-square"
        style={{ maxWidth: `${qrSize + 32}px` }}
      >
        {qrSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={qrSrc}
            alt={`QR Code Frame ${currentFrame}`}
            className="w-full h-full object-contain rounded-xl select-none"
            style={{ imageRendering: "pixelated" }}
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-slate-800">
            <RotateCcw className="w-8 h-8 animate-spin mb-2" />
            <span className="text-xs font-medium">Generating QR Frame...</span>
          </div>
        )}

        {generationError && (
          <div className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center p-4 text-center rounded-2xl">
            <AlertCircle className="w-10 h-10 text-red-500 mb-2" />
            <p className="text-sm font-semibold text-white">{generationError}</p>
          </div>
        )}
      </div>

      {/* Frame details / stats */}
      <div className="w-full space-y-4">
        <div className="flex justify-between items-center">
          <div className="flex flex-col">
            <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">
              Frame Sequence
            </span>
            <span className="text-lg font-bold text-slate-200">
              {isMetadata ? (
                <span className="text-blue-400 flex items-center">
                  <Info className="w-4 h-4 mr-1 inline" /> Metadata (Frame 0)
                </span>
              ) : (
                `Frame ${currentFrame} / ${totalFrames}`
              )}
            </span>
          </div>
          <div className="text-right flex flex-col">
            <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">
              Remaining
            </span>
            <span className="text-lg font-bold text-slate-200">{getEstimatedRemainingTime()}</span>
          </div>
        </div>

        {/* Playback progress bar */}
        <div className="w-full bg-slate-950/70 h-2.5 rounded-full overflow-hidden border border-white/5">
          <div
            className={`h-full transition-all duration-150 rounded-full ${
              isMetadata
                ? "bg-blue-500 shadow-md shadow-blue-500/50"
                : "bg-gradient-to-r from-blue-500 to-purple-600 shadow-md shadow-purple-500/50"
            }`}
            style={{ width: `${progressRatio}%` }}
          />
        </div>

        {/* Speed indicators */}
        <div className="grid grid-cols-2 gap-3 bg-slate-950/30 p-3 rounded-xl border border-white/5 text-xs text-slate-400">
          <div>
            <span className="text-slate-500">Est. Speed:</span>{" "}
            <span className="font-semibold text-slate-300">{getSpeedKbps()} KB/s</span>
          </div>
          <div className="text-right">
            <span className="text-slate-500">Frequency:</span>{" "}
            <span className="font-semibold text-slate-300">
              {(1000 / frameSpeed).toFixed(1)} frames/s
            </span>
          </div>
        </div>
      </div>

      {/* Playback Controls */}
      <div className="flex flex-wrap items-center justify-center gap-3 w-full">
        <button
          type="button"
          onClick={restartPlaying}
          className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl border border-white/10 hover:border-white/20 transition-all active:scale-95 shadow-md"
          title="Restart Sequence"
        >
          <RotateCcw className="w-5 h-5" />
        </button>

        {playState === "playing" ? (
          <button
            type="button"
            onClick={pausePlaying}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold shadow-lg shadow-blue-600/30 transition-all flex items-center space-x-2 active:scale-95"
          >
            <Pause className="w-5 h-5 fill-white" />
            <span>Pause Transfer</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={startPlaying}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white rounded-xl font-semibold shadow-lg shadow-blue-600/30 transition-all flex items-center space-x-2 active:scale-95"
          >
            <Play className="w-5 h-5 fill-white" />
            <span>{playState === "paused" ? "Resume" : "Start Transfer"}</span>
          </button>
        )}

        {/* Frame Manual selectors */}
        <div className="flex space-x-1 border border-white/10 p-1 rounded-xl bg-slate-950/20">
          <button
            onClick={() => setFrame(Math.max(0, currentFrame - 1))}
            disabled={currentFrame === 0}
            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-slate-200 disabled:opacity-30 disabled:pointer-events-none"
          >
            Prev
          </button>
          <button
            onClick={() => setFrame((currentFrame + 1) % qrFrames.length)}
            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-slate-200"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
