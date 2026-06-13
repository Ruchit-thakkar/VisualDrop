"use client";

import React, { useState } from "react";
import { useStore } from "../../store/useStore.js";
import UploadBox from "../../components/UploadBox.jsx";
import SettingsPanel from "../../components/SettingsPanel.jsx";
import QRPlayer from "../../components/QRPlayer.jsx";
import { Share2, ArrowRight, Loader2, Sparkles } from "lucide-react";

export default function SendPage() {
  const { prepareTransfer, qrFrames, resetSender } = useStore();
  const [fileOrText, setFileOrText] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileOrTextChange = (value) => {
    setFileOrText(value);
  };

  const handleGenerate = async () => {
    if (!fileOrText) return;
    
    setIsProcessing(true);
    try {
      await prepareTransfer(fileOrText);
    } catch (err) {
      console.error(err);
      alert("Failed to prepare file: " + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setFileOrText(null);
    resetSender();
  };

  return (
    <div className="py-8 space-y-8 animate-in fade-in duration-300">
      {/* Title Header */}
      <div className="flex flex-col space-y-2 border-b border-white/5 pb-4">
        <h1 className="text-3xl font-extrabold text-white flex items-center space-x-2">
          <Share2 className="w-8 h-8 text-blue-500" />
          <span>Send File or Text</span>
        </h1>
        <p className="text-slate-400 text-sm max-w-xl">
          Package files into a visual sequence of QR codes. Scan the generated QR stream from your receiver device.
        </p>
      </div>

      {/* Two-Column Responsive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Column 1: Config, Upload and Generate (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          <UploadBox 
            fileOrText={fileOrText} 
            onFileOrTextChange={handleFileOrTextChange} 
          />

          <SettingsPanel />

          {/* Action Buttons */}
          <div className="flex space-x-4">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={!fileOrText || isProcessing}
              className="flex-1 inline-flex items-center justify-center px-6 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold shadow-lg shadow-blue-500/25 disabled:opacity-40 disabled:pointer-events-none hover:scale-102 active:scale-98 transition-all duration-200"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  <span>Processing & Chunking...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  <span>Generate QR Sequence</span>
                </>
              )}
            </button>

            {qrFrames.length > 0 && (
              <button
                type="button"
                onClick={handleReset}
                className="px-6 py-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10 hover:border-white/20 transition-all font-semibold active:scale-98"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Column 2: Visual QR Stream Player (5 Cols) */}
        <div className="lg:col-span-5">
          <QRPlayer />
        </div>
      </div>
    </div>
  );
}
