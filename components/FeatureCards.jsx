"use client";

import React from "react";
import { motion } from "framer-motion";
import { ZapOff, ShieldCheck, FileArchive, MonitorSmartphone, Zap, Lock } from "lucide-react";

export default function FeatureCards() {
  const features = [
    {
      title: "Offline Transfer",
      description: "Absolutely no internet, cellular network, Wi-Fi router, or Bluetooth required. Transmits entirely visually.",
      icon: <ZapOff className="w-6 h-6 text-blue-400" />,
      color: "from-blue-500/10 to-blue-600/5"
    },
    {
      title: "100% Secure",
      description: "No radio eavesdropping possible. Data is displayed on one screen and captured by another directly.",
      icon: <ShieldCheck className="w-6 h-6 text-emerald-400" />,
      color: "from-emerald-500/10 to-emerald-600/5"
    },
    {
      title: "Multi-File Support",
      description: "Send and receive any text, images, PDF files, archives, audio, video, documents, and ZIP files.",
      icon: <FileArchive className="w-6 h-6 text-purple-400" />,
      color: "from-purple-500/10 to-purple-600/5"
    },
    {
      title: "Cross Platform",
      description: "Works seamlessly between iOS, Android, macOS, Windows, and Linux—all you need is a browser and camera.",
      icon: <MonitorSmartphone className="w-6 h-6 text-amber-400" />,
      color: "from-amber-500/10 to-amber-600/5"
    },
    {
      title: "Fast Visual Transmission",
      description: "Optimized chunk streaming pipelines display high-speed QR sequences for fast camera scanning.",
      icon: <Zap className="w-6 h-6 text-cyan-400" />,
      color: "from-cyan-500/10 to-cyan-600/5"
    },
    {
      title: "Privacy Focused",
      description: "Zero server storage. Files are chunked and converted on-device, then reconstructed entirely client-side.",
      icon: <Lock className="w-6 h-6 text-pink-400" />,
      color: "from-pink-500/10 to-pink-600/5"
    }
  ];

  const containerVariants = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100, damping: 15 } }
  };

  return (
    <div className="py-12 relative z-10">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Engineered for Secure Data Air-gapping
        </h2>
        <p className="mt-4 text-slate-400 max-w-2xl mx-auto">
          VisualDrop uses offline visual data modulation to transmit information between devices. Perfect for sensitive data and remote operations.
        </p>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {features.map((feature, index) => (
          <motion.div
            key={index}
            variants={cardVariants}
            whileHover={{ y: -5, borderColor: "rgba(255, 255, 255, 0.2)" }}
            className="glass rounded-2xl p-6 flex flex-col space-y-4 hover:shadow-xl hover:shadow-black/20 transition-shadow duration-300"
          >
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} border border-white/5 flex items-center justify-center`}>
              {feature.icon}
            </div>
            <h3 className="text-xl font-semibold text-slate-100">{feature.title}</h3>
            <p className="text-sm text-slate-400 leading-relaxed flex-grow">{feature.description}</p>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
