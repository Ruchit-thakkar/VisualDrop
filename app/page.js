"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import HeroSection from "../components/HeroSection.jsx";
import FeatureCards from "../components/FeatureCards.jsx";
import { 
  ArrowRight, Upload, Sliders, Play, 
  Download, ChevronDown, ChevronUp, FileCode2 
} from "lucide-react";

export default function Home() {
  const [openFaq, setOpenFaq] = useState(null);

  const steps = [
    {
      title: "Upload & Package",
      desc: "Drag-and-drop any file (up to 3MB) or type direct text. VisualDrop instantly compresses and partitions it into structured binary chunks.",
      icon: <Upload className="w-5 h-5 text-blue-400" />
    },
    {
      title: "Configure Speed",
      desc: "Tweak QR visual size, density, and animation speed (frame rate) to fit your receiving device's camera capability.",
      icon: <Sliders className="w-5 h-5 text-purple-400" />
    },
    {
      title: "Stream QR Sequence",
      desc: "Click start. The sender displays an automated visual loop of QR frames containing sequence indexing, session ID, and chunk data.",
      icon: <Play className="w-5 h-5 text-indigo-400" />
    },
    {
      title: "Scan & Reconstruct",
      desc: "Point the receiver camera at the screen. The receiver captures frames out-of-order, checks hashes, decrypts, and downloads the file.",
      icon: <Download className="w-5 h-5 text-emerald-400" />
    }
  ];

  const faqs = [
    {
      q: "How does VisualDrop transfer data without internet or radio networks?",
      a: "It transfers data entirely through the visual spectrum! The sender splits a compressed file into small binary blocks, converts them to base64, packages them into a structured JSON string, and generates a sequence of QR codes. The receiver uses a webcam to capture and decode these QR codes in real-time, tracking which frames have been received and stitching them back together in memory."
    },
    {
      q: "Is my data stored on any server?",
      a: "No. VisualDrop is a serverless, client-side web application. All compression, chunking, encryption, QR generation, decoding, and file reconstruction happen locally inside your browser's execution thread. No files or text data are ever sent over network links."
    },
    {
      q: "What is the maximum file size I can transfer?",
      a: "Because visual transmission rates are limited by webcam capture speeds (usually 5 to 15 frames per second), transferring very large files takes time. VisualDrop is optimized for text, codes, images, PDF documents, and small ZIP archives under 2MB to 3MB, which typically transfer in 10-60 seconds."
    },
    {
      q: "How does the built-in AES-256 Encryption work?",
      a: "If encryption is enabled, your file is encrypted in the browser using the Web Crypto API with AES-GCM (256-bit). The encryption key is derived from your password using PBKDF2 (100,000 iterations). Only devices that scan the sequence and enter the correct password can decrypt the chunks."
    },
    {
      q: "What happens if the camera misses some frames during scanning?",
      a: "The receiver automatically tracks missing frames (e.g. 'Waiting for frame 57') and ignores duplicate scans. The sender plays the QR sequence in a continuous loop, so any missed frames will simply be captured on the next cycle, allowing for error-resilient transfer."
    }
  ];

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <div className="space-y-24 pb-16">
      {/* Hero Section */}
      <HeroSection />

      {/* Feature Cards Grid */}
      <FeatureCards />

      {/* How it Works Section */}
      <section className="relative z-10 py-12 border-t border-white/5">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">How VisualDrop Works</h2>
          <p className="mt-4 text-slate-400 max-w-xl mx-auto">
            A seamless four-step visual communication pipeline running entirely in your browser sandbox.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, idx) => (
            <div key={idx} className="glass rounded-2xl p-6 relative flex flex-col space-y-4">
              {/* Step indicator */}
              <div className="absolute -top-4 -right-2 text-6xl font-black text-slate-800/20 select-none">
                0{idx + 1}
              </div>
              <div className="w-10 h-10 rounded-lg bg-slate-900 border border-white/10 flex items-center justify-center">
                {step.icon}
              </div>
              <h3 className="text-lg font-semibold text-slate-200">{step.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section className="relative z-10 py-12 border-t border-white/5 max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-white">Frequently Asked Questions</h2>
          <p className="mt-3 text-slate-400 text-sm">
            Everything you need to know about VisualDrop's visual sharing system.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="glass rounded-xl overflow-hidden border border-white/5 transition-all"
            >
              <button
                type="button"
                onClick={() => toggleFaq(idx)}
                className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
              >
                <span className="text-sm font-semibold text-slate-200 pr-4">{faq.q}</span>
                {openFaq === idx ? (
                  <ChevronUp className="w-4 h-4 text-slate-400 flex-shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
                )}
              </button>
              {openFaq === idx && (
                <div className="px-6 pb-5 pt-1 border-t border-white/5 bg-slate-950/20">
                  <p className="text-xs text-slate-400 leading-relaxed whitespace-pre-line">
                    {faq.a}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Call to action footer */}
      <section className="glass rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden max-w-4xl mx-auto border border-blue-500/10">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-600/5 pointer-events-none" />
        <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">Ready to air-gap your files?</h2>
        <p className="text-slate-400 text-sm max-w-md mx-auto mb-8">
          No installation or registration required. Try sending a text message or file between your phone and computer now.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link
            href="/send"
            className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all shadow-md active:scale-95"
          >
            Start Sending
          </Link>
          <Link
            href="/receive"
            className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10 rounded-xl font-semibold transition-all active:scale-95"
          >
            Open Scanner
          </Link>
        </div>
      </section>
    </div>
  );
}
