"use client";

import React, { useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
import { useStore } from "../store/useStore.js";
import { 
  Camera, RefreshCw, AlertTriangle, ShieldCheck, 
  VideoOff, Play, Pause 
} from "lucide-react";

export default function CameraScanner({ passwordInput }) {
  const { addScannedFrame, error: storeError, resetReceiver, receiveSessionId } = useStore();
  const [hasCameraPermission, setHasCameraPermission] = useState(null);
  const [devices, setDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [scannerError, setScannerError] = useState("");

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const animationFrameId = useRef(null);

  // 1. Get available cameras
  useEffect(() => {
    async function initDevices() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        streamRef.current = stream;
        setHasCameraPermission(true);

        const allDevices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = allDevices.filter(d => d.kind === "videoinput");
        setDevices(videoDevices);

        if (videoDevices.length > 0) {
          // Default to the environment (rear) camera if present, otherwise first device
          const backCam = videoDevices.find(d => 
            d.label.toLowerCase().includes("back") || 
            d.label.toLowerCase().includes("environment")
          );
          setSelectedDeviceId(backCam ? backCam.deviceId : videoDevices[0].deviceId);
        }

        // Clean up initial test stream
        stream.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      } catch (err) {
        console.error("Camera access failed:", err);
        setHasCameraPermission(false);
        setScannerError("Camera permission denied. Please allow camera access in your browser settings to scan QR codes.");
      }
    }

    if (isActive) {
      initDevices();
    }

    return () => {
      stopCamera();
    };
  }, [isActive]);

  // 2. Start/Restart Camera when active device changes
  useEffect(() => {
    if (isActive && selectedDeviceId) {
      startCamera(selectedDeviceId);
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [selectedDeviceId, isActive]);

  const startCamera = async (deviceId) => {
    stopCamera();

    try {
      const constraints = {
        video: {
          deviceId: deviceId ? { exact: deviceId } : undefined,
          width: { ideal: 1280 },
          height: { ideal: 720 },
          // request environment facing if no deviceId matches
          facingMode: deviceId ? undefined : "environment"
        }
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute("playsinline", "true"); // required for iOS Safari
        videoRef.current.play().then(() => {
          // Start decoding loop
          animationFrameId.current = requestAnimationFrame(decodeLoop);
        }).catch(err => {
          console.error("Video play failed:", err);
        });
      }
      setScannerError("");
    } catch (err) {
      console.error("Error starting camera device:", err);
      // Fallback without deviceId
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().then(() => {
            animationFrameId.current = requestAnimationFrame(decodeLoop);
          });
        }
        setScannerError("");
      } catch (fallbackErr) {
        setScannerError("Failed to connect to the selected camera. Try another camera device.");
      }
    }
  };

  const stopCamera = () => {
    if (animationFrameId.current) {
      cancelAnimationFrame(animationFrameId.current);
      animationFrameId.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  // 3. Decoding frame loop
  const decodeLoop = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas) return;

    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      const ctx = canvas.getContext("2d");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      // Draw current video frame to our canvas
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: "dontInvert"
      });

      if (code) {
        // Draw green overlay bounding box around the detected QR code
        drawOutline(ctx, code.location);
        
        // Pass code payload to store
        addScannedFrame(code.data, passwordInput);
      }
    }

    // Loop
    if (streamRef.current && isActive) {
      animationFrameId.current = requestAnimationFrame(decodeLoop);
    }
  };

  // Helper to draw outline around QR code
  const drawOutline = (ctx, location) => {
    const drawLine = (begin, end) => {
      ctx.beginPath();
      ctx.moveTo(begin.x, begin.y);
      ctx.lineTo(end.x, end.y);
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#3B82F6"; // Accent blue
      ctx.stroke();
    };

    drawLine(location.topLeftCorner, location.topRightCorner);
    drawLine(location.topRightCorner, location.bottomRightCorner);
    drawLine(location.bottomRightCorner, location.bottomLeftCorner);
    drawLine(location.bottomLeftCorner, location.topLeftCorner);
  };

  const handleDeviceChange = (e) => {
    setSelectedDeviceId(e.target.value);
  };

  const toggleScannerActive = () => {
    setIsActive(!isActive);
  };

  return (
    <div className="glass rounded-2xl overflow-hidden flex flex-col items-center p-6 space-y-6">
      {/* Scanner Control Header */}
      <div className="w-full flex flex-col sm:flex-row justify-between items-center gap-4 border-b border-white/5 pb-4">
        <div className="flex items-center space-x-2">
          <Camera className="w-5 h-5 text-blue-400 animate-pulse" />
          <h3 className="text-lg font-semibold text-slate-100">Live Camera Stream</h3>
        </div>
        
        {/* Toggle & Device Selectors */}
        <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
          {devices.length > 1 && (
            <div className="relative flex-grow sm:flex-grow-0">
              <select
                value={selectedDeviceId}
                onChange={handleDeviceChange}
                className="w-full bg-slate-950/60 border border-white/10 hover:border-white/20 rounded-xl px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-blue-500 cursor-pointer appearance-none pr-8"
              >
                {devices.map((device, idx) => (
                  <option key={device.deviceId} value={device.deviceId}>
                    {device.label || `Camera ${idx + 1}`}
                  </option>
                ))}
              </select>
              <RefreshCw className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-2.5 pointer-events-none" />
            </div>
          )}

          <button
            type="button"
            onClick={toggleScannerActive}
            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center space-x-1.5 transition-colors ${
              isActive 
                ? "bg-red-500/10 hover:bg-red-500/20 text-red-400 border-red-500/20" 
                : "bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border-emerald-500/20"
            }`}
          >
            {isActive ? (
              <>
                <VideoOff className="w-3.5 h-3.5" />
                <span>Stop Stream</span>
              </>
            ) : (
              <>
                <Camera className="w-3.5 h-3.5" />
                <span>Start Stream</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Scanner Window Viewport */}
      <div className="relative w-full aspect-video md:aspect-[4/3] max-w-xl bg-slate-950 rounded-2xl overflow-hidden border border-white/10 flex items-center justify-center">
        {isActive && hasCameraPermission && (
          <>
            {/* The Live Video Element */}
            <video
              ref={videoRef}
              className="absolute inset-0 w-full h-full object-cover"
              muted
              playsInline
            />
            {/* Outline overlay canvas for QR lines */}
            <canvas
              ref={canvasRef}
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            />
            {/* Target overlay graphic */}
            <div className="absolute inset-0 border-[3px] border-blue-500/20 flex items-center justify-center pointer-events-none">
              <div className="w-48 h-48 sm:w-64 sm:h-64 border-2 border-dashed border-blue-500/40 rounded-3xl relative animate-pulse">
                {/* Neon Corners */}
                <div className="absolute top-[-2px] left-[-2px] w-8 h-8 border-t-[4px] border-l-[4px] border-blue-400 rounded-tl-xl" />
                <div className="absolute top-[-2px] right-[-2px] w-8 h-8 border-t-[4px] border-r-[4px] border-blue-400 rounded-tr-xl" />
                <div className="absolute bottom-[-2px] left-[-2px] w-8 h-8 border-b-[4px] border-l-[4px] border-blue-400 rounded-bl-xl" />
                <div className="absolute bottom-[-2px] right-[-2px] w-8 h-8 border-b-[4px] border-r-[4px] border-blue-400 rounded-br-xl" />
                
                {/* Scan line */}
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-blue-400 to-transparent shadow-[0_0_8px_#3B82F6] animate-[scan_2s_infinite_ease-in-out]" />
              </div>
            </div>
          </>
        )}

        {/* Not Active Overlay */}
        {!isActive && (
          <div className="flex flex-col items-center space-y-2 text-slate-500 text-center px-4">
            <VideoOff className="w-10 h-10 animate-bounce" />
            <h4 className="text-slate-400 font-semibold text-sm">Scanner Suspended</h4>
            <p className="text-xs text-slate-600 max-w-xs">
              Click "Start Stream" above to enable video scanner.
            </p>
          </div>
        )}

        {/* Permission Denied / Error Panel */}
        {hasCameraPermission === false && (
          <div className="flex flex-col items-center justify-center p-6 text-center space-y-4 absolute inset-0 bg-slate-950/95 z-20">
            <AlertTriangle className="w-12 h-12 text-amber-500 animate-pulse" />
            <h4 className="text-slate-300 font-semibold text-md">Camera Permission Needed</h4>
            <p className="text-xs text-slate-500 max-w-sm">
              VisualDrop decodes QR codes entirely inside your browser sandbox. To scan files, please grant camera access in your address bar settings.
            </p>
          </div>
        )}
      </div>

      {/* Real-time status / error banners */}
      {storeError && (
        <div className="w-full max-w-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 p-3.5 rounded-xl flex items-center space-x-2.5 text-xs animate-shake">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>{storeError}</span>
        </div>
      )}

      {receiveSessionId && !storeError && (
        <div className="w-full max-w-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 p-3.5 rounded-xl flex items-center space-x-2.5 text-xs">
          <ShieldCheck className="w-4 h-4 text-blue-400 flex-shrink-0" />
          <span>Connected to Active Transfer Session: <span className="font-mono font-bold">{receiveSessionId}</span></span>
        </div>
      )}

      <style jsx global>{`
        @keyframes scan {
          0%, 100% { top: 0%; }
          50% { top: 100%; }
        }
      `}</style>
    </div>
  );
}
