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
    <div className="relative w-full h-full bg-slate-950 rounded-3xl overflow-hidden border border-white/10 flex flex-col flex-grow min-h-[450px]">
      {/* Absolute Video Frame */}
      {isActive && hasCameraPermission && (
        <>
          <video
            ref={videoRef}
            className="absolute inset-0 w-full h-full object-cover"
            muted
            playsInline
          />
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />
          {/* Target Scanner overlay graphic */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
            <div className="w-48 h-48 sm:w-64 sm:h-64 border border-blue-500/25 rounded-3xl relative">
              {/* Neon Corners */}
              <div className="absolute top-[-2px] left-[-2px] w-8 h-8 border-t-[4px] border-l-[4px] border-blue-400 rounded-tl-xl" />
              <div className="absolute top-[-2px] right-[-2px] w-8 h-8 border-t-[4px] border-r-[4px] border-blue-400 rounded-tr-xl" />
              <div className="absolute bottom-[-2px] left-[-2px] w-8 h-8 border-b-[4px] border-l-[4px] border-blue-400 rounded-bl-xl" />
              <div className="absolute bottom-[-2px] right-[-2px] w-8 h-8 border-b-[4px] border-r-[4px] border-blue-400 rounded-br-xl" />
              
              {/* Pulsing Scanner laser */}
              <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-transparent via-blue-400 to-transparent shadow-[0_0_10px_#3B82F6] animate-[scan_2.5s_infinite_ease-in-out]" />
            </div>
          </div>
        </>
      )}

      {/* Floating Header Controls */}
      <div className="absolute top-4 left-4 right-4 z-20 flex justify-between items-start pointer-events-none">
        {/* Active Session Indicator (Top Left) */}
        {receiveSessionId ? (
          <div className="glass px-3 py-1.5 rounded-xl text-[10px] font-semibold text-blue-400 flex items-center space-x-1 border border-blue-500/20 shadow-lg pointer-events-auto">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping" />
            <span>ID: {receiveSessionId}</span>
          </div>
        ) : (
          <div className="glass px-3 py-1.5 rounded-xl text-[10px] font-semibold text-slate-400 border border-white/5 shadow-lg pointer-events-auto">
            <span>Awaiting Sender...</span>
          </div>
        )}

        {/* Action Toggles (Top Right) */}
        <div className="flex items-center space-x-2 pointer-events-auto">
          {devices.length > 1 && (
            <div className="relative">
              <select
                value={selectedDeviceId}
                onChange={handleDeviceChange}
                className="bg-slate-900/80 backdrop-blur-md border border-white/10 rounded-xl pl-3 pr-8 py-1.5 text-[10px] text-slate-300 focus:outline-none focus:border-blue-500 cursor-pointer appearance-none shadow-lg"
              >
                {devices.map((device, idx) => (
                  <option key={device.deviceId} value={device.deviceId}>
                    {device.label || `Camera ${idx + 1}`}
                  </option>
                ))}
              </select>
              <RefreshCw className="w-3 h-3 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
            </div>
          )}

          <button
            type="button"
            onClick={toggleScannerActive}
            className={`px-3 py-1.5 rounded-xl border text-[10px] font-semibold flex items-center space-x-1 shadow-lg backdrop-blur-md transition-colors ${
              isActive 
                ? "bg-red-950/80 border-red-500/30 text-red-400" 
                : "bg-emerald-950/80 border-emerald-500/30 text-emerald-400"
            }`}
          >
            {isActive ? <VideoOff className="w-3.5 h-3.5" /> : <Camera className="w-3.5 h-3.5" />}
            <span>{isActive ? "Off" : "On"}</span>
          </button>
        </div>
      </div>

      {/* Screen Suspended Overlay */}
      {!isActive && (
        <div className="absolute inset-0 bg-slate-950/90 z-10 flex flex-col items-center justify-center space-y-2 text-slate-500 text-center px-4">
          <VideoOff className="w-10 h-10 animate-bounce" />
          <h4 className="text-slate-400 font-semibold text-sm">Scanner Suspended</h4>
          <p className="text-xs text-slate-600 max-w-xs">
            Toggle the camera switch on the top right to resume scanning.
          </p>
        </div>
      )}

      {/* Camera Permission Error Panel */}
      {hasCameraPermission === false && (
        <div className="absolute inset-0 bg-slate-950/95 z-20 flex flex-col items-center justify-center p-6 text-center space-y-4">
          <AlertTriangle className="w-12 h-12 text-amber-500 animate-pulse" />
          <h4 className="text-slate-300 font-semibold text-md">Camera Access Required</h4>
          <p className="text-xs text-slate-500 max-w-sm">
            VisualDrop decodes QR streams in your browser memory. Please grant camera permission in your address bar to continue.
          </p>
        </div>
      )}

      {/* Internal style for the laser scan animation */}
      <style jsx global>{`
        @keyframes scan {
          0%, 100% { top: 0%; }
          50% { top: 100%; }
        }
      `}</style>
    </div>
  );
}
