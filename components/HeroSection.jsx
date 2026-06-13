"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Share2, Eye, ShieldCheck, ZapOff, RefreshCw } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden py-20 lg:py-28 flex flex-col items-center justify-center min-h-[70vh]">
      {/* Background glowing rings */}
      <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none">
        <div className="glow-bg top-[10%] left-[10%] sm:left-[25%]" />
        <div className="glow-bg-secondary bottom-[10%] right-[10%] sm:right-[25%]" />
      </div>

      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center">
        {/* Animated Badge */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center space-x-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1.5 text-xs font-semibold text-blue-400 mb-6"
        >
          <ZapOff className="w-3.5 h-3.5 animate-bounce" />
          <span>No Internet • No Bluetooth • No Local Servers Required</span>
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="text-4xl font-extrabold tracking-tight sm:text-6xl md:text-7xl mb-6 bg-gradient-to-b from-white via-slate-100 to-slate-400 bg-clip-text text-transparent"
        >
          VisualDrop
        </motion.h1>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mx-auto max-w-2xl text-lg sm:text-xl md:text-2xl text-slate-300 font-medium tracking-wide mb-10 leading-relaxed"
        >
          Transfer Files Offline Using Only{" "}
          <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent font-bold">
            QR Codes
          </span>
        </motion.p>

        {/* Call to Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="flex flex-col sm:flex-row justify-center items-center gap-4 sm:gap-6 mb-16"
        >
          <Link
            href="/send"
            className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-semibold shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 hover:scale-102 active:scale-98 transition-all duration-200 group text-lg"
          >
            <Share2 className="w-5 h-5 mr-2 group-hover:rotate-6 transition-transform" />
            Send Files
          </Link>

          <Link
            href="/receive"
            className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-white/10 hover:border-white/20 font-semibold shadow-lg hover:scale-102 active:scale-98 transition-all duration-200 group text-lg"
          >
            <Eye className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
            Receive Files
          </Link>
        </motion.div>

        {/* Animated Feature Badges */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-3xl mx-auto pt-6 border-t border-white/5"
        >
          <div className="flex items-center justify-center space-x-2 text-sm text-slate-400">
            <ShieldCheck className="w-4 h-4 text-green-400" />
            <span>100% Secure & Private</span>
          </div>
          <div className="flex items-center justify-center space-x-2 text-sm text-slate-400">
            <RefreshCw className="w-4 h-4 text-blue-400 animate-spin-slow" />
            <span>Cross Platform Support</span>
          </div>
          <div className="col-span-2 md:col-span-1 flex items-center justify-center space-x-2 text-sm text-slate-400">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
            <span>Fully Offline Protocol</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
