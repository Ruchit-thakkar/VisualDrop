"use client";

import React, { useEffect, useState } from "react";
import { useStore } from "../store/useStore.js";
import { 
  Download, FileCheck, Image as ImageIcon, FileText, 
  Music, FileCode, CheckCircle2, ShieldCheck, Share2 
} from "lucide-react";

export default function FilePreview() {
  const {
    reconstructedFileUrl,
    reconstructedFileInfo,
    isComplete,
    resetReceiver
  } = useStore();

  const [textPreview, setTextPreview] = useState("");

  // Helper to format file size
  const formatBytes = (bytes) => {
    if (!bytes) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  // If text file, fetch and display preview contents
  useEffect(() => {
    if (isComplete && reconstructedFileUrl && reconstructedFileInfo) {
      const type = reconstructedFileInfo.type.toLowerCase();
      if (type.startsWith("text/") || type.includes("json") || type.includes("javascript")) {
        fetch(reconstructedFileUrl)
          .then(res => res.text())
          .then(text => {
            // Cap at 2000 characters for preview stability
            setTextPreview(text.length > 2000 ? text.substring(0, 2000) + "\n... [preview truncated]" : text);
          })
          .catch(err => console.error("Could not fetch preview:", err));
      }
    }
  }, [isComplete, reconstructedFileUrl, reconstructedFileInfo]);

  if (!isComplete || !reconstructedFileInfo) return null;

  const isImage = reconstructedFileInfo.type.startsWith("image/");
  const isAudio = reconstructedFileInfo.type.startsWith("audio/");
  const isText = reconstructedFileInfo.type.startsWith("text/") || 
                 reconstructedFileInfo.type.includes("json") || 
                 reconstructedFileInfo.type.includes("javascript");

  return (
    <div className="glass rounded-2xl p-6 flex flex-col items-center space-y-6 max-w-xl mx-auto w-full animate-in zoom-in-95 duration-300">
      {/* Celebration Header */}
      <div className="flex flex-col items-center text-center space-y-2">
        <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
          <CheckCircle2 className="w-8 h-8 animate-bounce" />
        </div>
        <h3 className="text-xl font-bold text-slate-100">Transfer Reconstructed!</h3>
        <p className="text-xs text-slate-400">File verified and re-assembled on device</p>
      </div>

      {/* File Info Box */}
      <div className="w-full bg-slate-950/40 border border-white/5 rounded-xl p-4 flex items-center space-x-4">
        <div className="p-3 bg-slate-900 border border-white/10 rounded-xl flex-shrink-0 text-blue-400">
          {isImage ? (
            <ImageIcon className="w-8 h-8" />
          ) : isAudio ? (
            <Music className="w-8 h-8" />
          ) : isText ? (
            <FileText className="w-8 h-8" />
          ) : (
            <FileCheck className="w-8 h-8" />
          )}
        </div>
        <div className="min-w-0 flex-grow">
          <h4 className="text-sm font-semibold text-slate-200 truncate" title={reconstructedFileInfo.name}>
            {reconstructedFileInfo.name}
          </h4>
          <div className="flex space-x-2 text-xs text-slate-500 mt-1">
            <span>{formatBytes(reconstructedFileInfo.size)}</span>
            <span>•</span>
            <span className="truncate max-w-[150px]">{reconstructedFileInfo.type}</span>
          </div>
        </div>
      </div>

      {/* Interactive Preview Panel */}
      {isImage && (
        <div className="w-full bg-slate-950/20 rounded-xl overflow-hidden border border-white/5 max-h-[250px] flex items-center justify-center p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={reconstructedFileUrl}
            alt="Reconstructed preview"
            className="max-w-full max-h-[230px] rounded-lg object-contain"
          />
        </div>
      )}

      {isAudio && (
        <div className="w-full bg-slate-950/40 p-4 rounded-xl border border-white/5">
          <audio src={reconstructedFileUrl} controls className="w-full accent-blue-500" />
        </div>
      )}

      {isText && textPreview && (
        <div className="w-full bg-slate-950/60 p-4 rounded-xl border border-white/5 max-h-[180px] overflow-y-auto">
          <pre className="text-left font-mono text-slate-300 text-[11px] whitespace-pre-wrap leading-relaxed">
            {textPreview}
          </pre>
        </div>
      )}

      {/* Download Action Buttons */}
      <div className="w-full flex flex-col sm:flex-row gap-3">
        <a
          href={reconstructedFileUrl}
          download={reconstructedFileInfo.name}
          className="flex-1 inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-semibold shadow-lg shadow-emerald-600/20 hover:scale-102 transition-all duration-150 group"
        >
          <Download className="w-5 h-5 mr-2 group-hover:-translate-y-0.5 transition-transform" />
          Download File
        </a>

        <button
          type="button"
          onClick={resetReceiver}
          className="px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10 hover:border-white/20 font-medium hover:scale-102 transition-all duration-150"
        >
          Scan Another
        </button>
      </div>
    </div>
  );
}
