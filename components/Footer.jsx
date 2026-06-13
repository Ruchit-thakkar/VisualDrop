import React from "react";
import Link from "next/link";
import { Zap, Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="w-full border-t border-white/10 bg-slate-950 py-8 mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          {/* Logo Section */}
          <div className="flex flex-col items-center md:items-start space-y-2">
            <Link href="/" className="flex items-center space-x-2 group">
              <div className="flex h-7 w-7 items-center justify-center rounded bg-gradient-to-br from-blue-500 to-purple-600">
                <Zap className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors">
                VisualDrop
              </span>
            </Link>
            <p className="text-xs text-slate-500 text-center md:text-left">
              Transfer files offline using only a sequence of animated QR codes.
            </p>
          </div>

          {/* Links Section */}
          <div className="flex justify-center space-x-6">
            <Link href="/" className="text-sm text-slate-400 hover:text-white transition-colors">
              Home
            </Link>
            <Link href="/about" className="text-sm text-slate-400 hover:text-white transition-colors">
              About
            </Link>
            <Link href="/about#privacy" className="text-sm text-slate-400 hover:text-white transition-colors">
              Privacy Policy
            </Link>
          </div>

          {/* Social / Info Section */}
          <div className="flex flex-col items-center md:items-end space-y-2">
            <div className="flex space-x-4">
              <a
                href="https://github."
                target="_blank"
                rel="noreferrer"
                className="text-slate-400 hover:text-white transition-colors"
                aria-label="GitHub Repository"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
                </svg>
              </a>
            </div>
            <span className="text-xs text-slate-500 flex items-center">
              Made with <Heart className="w-3.5 h-3.5 text-purple-500 mx-1 fill-purple-500" /> offline.
            </span>
          </div>
        </div>
        
        <div className="mt-8 border-t border-white/5 pt-6 text-center">
          <p className="text-[11px] text-slate-600">
            &copy; {new Date().getFullYear()} VisualDrop. No cookies. No server data storage. 100% peer-to-peer visual transmission.
          </p>
        </div>
      </div>
    </footer>
  );
}
