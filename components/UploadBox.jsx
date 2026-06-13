"use client";

import React, { useState, useRef } from "react";
import { 
  Upload, FileText, FileImage, FileVideo, 
  FileArchive, File, FileCode, Check, AlertCircle, X 
} from "lucide-react";

export default function UploadBox({ onFileOrTextChange, fileOrText }) {
  const [activeTab, setActiveTab] = useState("file"); // "file" | "text"
  const [dragActive, setDragActive] = useState(false);
  const [textVal, setTextVal] = useState("");
  const fileInputRef = useRef(null);

  // Helper to format file size
  const formatBytes = (bytes, decimals = 2) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
  };

  // Helper to get file icon based on mime type
  const getFileIcon = (mimeType, fileName) => {
    if (!mimeType) return <File className="w-8 h-8 text-slate-400" />;
    
    const lowerType = mimeType.toLowerCase();
    const extension = fileName ? fileName.split(".").pop().toLowerCase() : "";

    if (lowerType.startsWith("image/")) {
      return <FileImage className="w-8 h-8 text-blue-400" />;
    }
    if (lowerType.startsWith("video/")) {
      return <FileVideo className="w-8 h-8 text-purple-400" />;
    }
    if (lowerType.startsWith("text/")) {
      return <FileText className="w-8 h-8 text-emerald-400" />;
    }
    if (
      lowerType.includes("zip") || 
      lowerType.includes("tar") || 
      lowerType.includes("rar") || 
      ["zip", "rar", "7z", "tar", "gz"].includes(extension)
    ) {
      return <FileArchive className="w-8 h-8 text-amber-400" />;
    }
    if (
      lowerType.includes("javascript") || 
      lowerType.includes("json") || 
      lowerType.includes("html") ||
      ["js", "jsx", "html", "css", "json", "py", "go"].includes(extension)
    ) {
      return <FileCode className="w-8 h-8 text-cyan-400" />;
    }
    
    return <File className="w-8 h-8 text-slate-400" />;
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      onFileOrTextChange(file);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      onFileOrTextChange(e.target.files[0]);
    }
  };

  const handleTextChange = (e) => {
    const text = e.target.value;
    setTextVal(text);
    onFileOrTextChange(text || null);
  };

  const handleClear = () => {
    onFileOrTextChange(null);
    setTextVal("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const isFileSelected = fileOrText && typeof fileOrText === "object" && typeof fileOrText.arrayBuffer === "function";
  const isTextEntered = typeof fileOrText === "string";

  return (
    <div className="glass rounded-2xl p-6 flex flex-col space-y-4">
      {/* Tabs */}
      <div className="flex bg-slate-950/50 p-1 rounded-xl border border-white/5">
        <button
          type="button"
          onClick={() => {
            setActiveTab("file");
            handleClear();
          }}
          className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
            activeTab === "file"
              ? "bg-slate-800 text-white shadow-sm"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          File Upload
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab("text");
            handleClear();
          }}
          className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
            activeTab === "text"
              ? "bg-slate-800 text-white shadow-sm"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Share Text
        </button>
      </div>

      {/* File Upload View */}
      {activeTab === "file" && (
        <div className="flex-1 flex flex-col justify-center">
          {!isFileSelected ? (
            <label
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 ${
                dragActive
                  ? "border-blue-500 bg-blue-500/5 scale-98"
                  : "border-white/10 hover:border-white/20 bg-slate-950/20 hover:bg-slate-950/40"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={handleFileChange}
              />
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Upload className="w-6 h-6 text-blue-400" />
              </div>
              <p className="text-sm font-medium text-slate-200">
                Drag and drop your file here, or <span className="text-blue-400 hover:text-blue-300">browse</span>
              </p>
              <p className="text-xs text-slate-500 mt-2">
                Supports Images, Videos, PDFs, ZIPs, documents & text
              </p>
            </label>
          ) : (
            /* Selected File Details */
            <div className="border border-white/10 bg-slate-950/30 rounded-xl p-4 flex items-center justify-between">
              <div className="flex items-center space-x-4 min-w-0">
                <div className="p-2 bg-slate-900 border border-white/5 rounded-lg flex-shrink-0">
                  {getFileIcon(fileOrText.type, fileOrText.name)}
                </div>
                <div className="min-w-0">
                  <h4 className="text-sm font-semibold text-slate-200 truncate pr-4">
                    {fileOrText.name}
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5 flex space-x-2">
                    <span>{formatBytes(fileOrText.size)}</span>
                    <span className="text-slate-600">•</span>
                    <span className="truncate max-w-[150px]">{fileOrText.type || "unknown mime"}</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClear}
                className="p-1.5 hover:bg-white/5 rounded-lg text-slate-400 hover:text-white transition-colors"
                aria-label="Remove file"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Text Area View */}
      {activeTab === "text" && (
        <div className="flex-1 flex flex-col space-y-2">
          <textarea
            value={textVal}
            onChange={handleTextChange}
            placeholder="Type or paste your text here..."
            className="w-full min-h-[160px] bg-slate-950/40 border border-white/10 rounded-xl p-4 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors resize-none"
          />
          {isTextEntered && (
            <div className="flex justify-between items-center text-xs text-slate-500 px-1">
              <span>{textVal.length} characters</span>
              <button
                type="button"
                onClick={handleClear}
                className="text-slate-400 hover:text-white transition-colors flex items-center"
              >
                Clear text
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
