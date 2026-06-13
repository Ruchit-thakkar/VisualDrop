"use client";

import React from "react";
import { useStore } from "../store/useStore.js";
import { 
  Sliders, Image as ImageIcon, Gauge, 
  Layers, PackageCheck, ShieldAlert, KeyRound, CopyCheck 
} from "lucide-react";

export default function SettingsPanel() {
  const {
    frameSpeed,
    qrSize,
    chunkSize,
    compression,
    encryption,
    encryptionPassword,
    repeatCount,
    setFrameSpeed,
    setQrSize,
    setChunkSize,
    setCompression,
    setEncryption,
    setEncryptionPassword,
    setRepeatCount
  } = useStore();

  return (
    <div className="glass rounded-2xl p-6 flex flex-col space-y-6">
      {/* Title */}
      <div className="flex items-center space-x-2 border-b border-white/5 pb-3">
        <Sliders className="w-5 h-5 text-blue-400" />
        <h3 className="text-lg font-semibold text-slate-100">Transmission Settings</h3>
      </div>

      {/* QR Code Size Settings */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-sm">
          <label className="text-slate-300 font-medium flex items-center">
            <ImageIcon className="w-4 h-4 mr-1.5 text-slate-400" />
            QR Code Size
          </label>
          <span className="text-blue-400 font-mono font-semibold">{qrSize}px</span>
        </div>
        <input
          type="range"
          min="200"
          max="500"
          step="50"
          value={qrSize}
          onChange={(e) => setQrSize(parseInt(e.target.value))}
          className="w-full h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-blue-500"
        />
        <div className="flex justify-between text-[11px] text-slate-500">
          <span>200px (Mobile)</span>
          <span>400px (Default)</span>
          <span>500px (Large screen)</span>
        </div>
      </div>

      {/* Frame Speed Settings */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-sm">
          <label className="text-slate-300 font-medium flex items-center">
            <Gauge className="w-4 h-4 mr-1.5 text-slate-400" />
            Frame Interval
          </label>
          <span className="text-blue-400 font-mono font-semibold">{frameSpeed}ms</span>
        </div>
        <input
          type="range"
          min="100"
          max="1000"
          step="50"
          value={frameSpeed}
          onChange={(e) => setFrameSpeed(parseInt(e.target.value))}
          className="w-full h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-blue-500"
        />
        <div className="flex justify-between text-[11px] text-slate-500">
          <span>100ms (Fast)</span>
          <span>300ms (Default)</span>
          <span>1000ms (Slow)</span>
        </div>
      </div>

      {/* Repetition Strategy settings */}
      <div className="space-y-3">
        <label className="text-sm text-slate-300 font-medium flex items-center">
          <CopyCheck className="w-4 h-4 mr-1.5 text-slate-400" />
          Frame Repetitions
        </label>
        <div className="grid grid-cols-4 gap-2 bg-slate-950/50 p-1 rounded-xl border border-white/5">
          {[1, 2, 3, 4].map((count) => (
            <button
              key={count}
              type="button"
              onClick={() => setRepeatCount(count)}
              className={`py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 ${
                repeatCount === count
                  ? "bg-blue-500/10 text-blue-400 border border-blue-500/25"
                  : "text-slate-400 hover:text-slate-200 border border-transparent"
              }`}
            >
              {count}x
            </button>
          ))}
        </div>
        <p className="text-[10px] text-slate-500 leading-tight">
          * Displaying each frame multiple times helps the receiver capture missed QR codes without waiting for the full loop.
        </p>
      </div>

      {/* Chunk Size Options */}
      <div className="space-y-3">
        <label className="text-sm text-slate-300 font-medium flex items-center">
          <Layers className="w-4 h-4 mr-1.5 text-slate-400" />
          Chunk Density
        </label>
        <div className="grid grid-cols-2 gap-2 bg-slate-950/50 p-1 rounded-xl border border-white/5">
          {[
            { id: "adaptive", label: "Adaptive", desc: "Auto Size" },
            { id: "small", label: "Small", desc: "150 bytes" },
            { id: "medium", label: "Medium", desc: "400 bytes" },
            { id: "large", label: "Large", desc: "800 bytes" }
          ].map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setChunkSize(option.id)}
              className={`py-1.5 px-2 rounded-lg flex flex-col items-center transition-all duration-150 ${
                chunkSize === option.id
                  ? "bg-blue-500/10 text-blue-400 border border-blue-500/25"
                  : "text-slate-400 hover:text-slate-200 border border-transparent"
              }`}
            >
              <span className="text-xs font-semibold">{option.label}</span>
              <span className="text-[9px] opacity-70 mt-0.5">{option.desc}</span>
            </button>
          ))}
        </div>
        <p className="text-[10px] text-slate-500 leading-tight">
          * Adaptive Automatically shrinks chunk density for small files to guarantee faster scans, and scales up for larger files to limit frame count.
        </p>
      </div>

      {/* Compression & Encryption Toggles */}
      <div className="space-y-4 pt-2 border-t border-white/5">
        {/* Compression */}
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-sm font-medium text-slate-300 flex items-center">
              <PackageCheck className="w-4 h-4 mr-1.5 text-slate-400" />
              Gzip Compression
            </span>
            <span className="text-[11px] text-slate-500">Shrinks size before coding (Default)</span>
          </div>
          <button
            type="button"
            onClick={() => setCompression(!compression)}
            className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              compression ? "bg-blue-500" : "bg-slate-950"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                compression ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        {/* Encryption */}
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-sm font-medium text-slate-300 flex items-center">
              <ShieldAlert className="w-4 h-4 mr-1.5 text-slate-400" />
              AES-256 Encryption
            </span>
            <span className="text-[11px] text-slate-500">Secure payload with password</span>
          </div>
          <button
            type="button"
            onClick={() => setEncryption(!encryption)}
            className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              encryption ? "bg-purple-500" : "bg-slate-950"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                encryption ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        {/* Encryption Password Input */}
        {encryption && (
          <div className="space-y-1.5 bg-slate-950/40 p-3 rounded-xl border border-purple-500/10 animate-in fade-in slide-in-from-top duration-200">
            <label className="text-xs text-purple-400 font-medium flex items-center">
              <KeyRound className="w-3.5 h-3.5 mr-1" />
              Enter Secret Key / Password
            </label>
            <input
              type="password"
              placeholder="e.g. MyPassword123"
              value={encryptionPassword}
              onChange={(e) => setEncryptionPassword(e.target.value)}
              className="w-full bg-slate-950/80 border border-white/10 rounded-lg py-1.5 px-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-purple-500 transition-colors"
            />
            <p className="text-[9px] text-slate-500 leading-tight">
              * Receiver MUST input this exact key after scanning finishes to decrypt and access the file.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
