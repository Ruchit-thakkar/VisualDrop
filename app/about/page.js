"use client";

import React from "react";
import { 
  ShieldCheck, ZapOff, RefreshCw, Cpu, 
  HelpCircle, Info, Lock, Smartphone, Terminal 
} from "lucide-react";

export default function AboutPage() {
  return (
    <div className="py-8 max-w-4xl mx-auto space-y-12 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="flex flex-col space-y-2 border-b border-white/5 pb-4">
        <h1 className="text-3xl font-extrabold text-white flex items-center space-x-2">
          <Info className="w-8 h-8 text-blue-500" />
          <span>About VisualDrop</span>
        </h1>
        <p className="text-slate-400 text-sm">
          Learn how VisualDrop enables secure, offline, cross-platform file transfers using only the visual spectrum.
        </p>
      </div>

      {/* Intro section */}
      <section className="glass rounded-2xl p-6 sm:p-8 space-y-6">
        <h2 className="text-xl font-bold text-white">The Concept</h2>
        <p className="text-slate-300 text-sm leading-relaxed">
          Traditional file transfer solutions (Airdrop, ShareIt, Bluetooth, local file servers, cloud drives) all rely on radio waves (Wi-Fi, Bluetooth) or internet servers. In sensitive environments, these transmission protocols present risk: radio signals can be intercepted, captured, or spoofed.
        </p>
        <p className="text-slate-300 text-sm leading-relaxed">
          <strong>VisualDrop</strong> operates under an <strong>air-gapped</strong> security model. By encoding compressed file bytes into a sequence of high-density QR codes and rendering them as a video stream, data is transferred solely through visual lines of sight. It is physically impossible to eavesdrop on the transfer from a distance unless a camera is positioned directly in front of the screens.
        </p>
      </section>

      {/* Tech Stack Specs Grid */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold text-white">Browser-Native Technology</h2>
        <p className="text-slate-400 text-sm">
          VisualDrop utilizes standard modern browser APIs. It requires no installation, runs entirely locally, and operates offline.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass rounded-xl p-5 flex items-start space-x-4">
            <div className="p-2.5 bg-slate-900 border border-white/5 rounded-lg text-blue-400 flex-shrink-0">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-200 text-sm">Gzip Compression Streams</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Uses the browser's native <code>CompressionStream</code> and <code>DecompressionStream</code> APIs to compress payloads before encoding. This shrinks data size by 30-70% for documents and text.
              </p>
            </div>
          </div>

          <div className="glass rounded-xl p-5 flex items-start space-x-4">
            <div className="p-2.5 bg-slate-900 border border-white/5 rounded-lg text-purple-400 flex-shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-200 text-sm">AES-GCM Cryptography</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Derives keys using PBKDF2 (100k rounds) and encrypts chunk bytes client-side via <code>SubtleCrypto</code>. Your passwords never cross the network because there is no network.
              </p>
            </div>
          </div>

          <div className="glass rounded-xl p-5 flex items-start space-x-4">
            <div className="p-2.5 bg-slate-900 border border-white/5 rounded-lg text-cyan-400 flex-shrink-0">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-200 text-sm">Stream Reconstruction</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Decodes and structures frames out-of-order, verifying SHA-256 hashes of individual blocks, then generates an offline download URL using <code>URL.createObjectURL</code>.
              </p>
            </div>
          </div>

          <div className="glass rounded-xl p-5 flex items-start space-x-4">
            <div className="p-2.5 bg-slate-900 border border-white/5 rounded-lg text-emerald-400 flex-shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-200 text-sm">Hardware-Accelerated Scanning</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Webcam frames are painted onto a GPU-accelerated <code>HTMLCanvasElement</code>. The <code>jsQR</code> decoder processes frames dynamically at up to 60fps to decode sequences quickly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Privacy Policy Section */}
      <section id="privacy" className="glass rounded-2xl p-6 sm:p-8 space-y-6 border border-emerald-500/10">
        <h2 className="text-xl font-bold text-slate-100 flex items-center">
          <ShieldCheck className="w-5 h-5 text-emerald-400 mr-2" />
          Privacy Policy
        </h2>
        <p className="text-slate-300 text-sm leading-relaxed">
          VisualDrop is designed from the ground up to protect user privacy:
        </p>
        <ul className="list-disc list-inside text-xs text-slate-400 space-y-2.5 pl-2 leading-relaxed">
          <li><strong>No Server storage:</strong> The site has no backend server or cloud databases. There is no place for your data to be stored or logged.</li>
          <li><strong>No Cookies or Tracking:</strong> We use no advertising networks, marketing pixels, or analytics tools. We collect zero telemetries.</li>
          <li><strong>Local Execution:</strong> 100% of the chunking, encoding, compression, and encryption/decryption happen inside your device's browser memory (RAM). When you close the tab, all states are cleared.</li>
          <li><strong>Offline Usability:</strong> Once the page is loaded, you can disconnect your internet entirely (enable Airplane Mode) and the transfer will continue to work perfectly.</li>
        </ul>
      </section>

      {/* Help Section */}
      <section className="space-y-4 text-center border-t border-white/5 pt-8">
        <HelpCircle className="w-8 h-8 text-blue-400 mx-auto" />
        <h2 className="text-lg font-bold text-white">Need Help?</h2>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          Verify that your webcam lens is clean, and adjust the QR code size slider or chunk density if scanning fails due to reflections or camera blur.
        </p>
      </section>
    </div>
  );
}
