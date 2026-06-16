import React from "react";
import { Sun, Moon, Wallet, CloudLightning, Database } from "lucide-react";
import { isFirebaseConfigured } from "../firebase";

export default function Navbar({ theme, toggleTheme }) {
  return (
    <nav className="sticky top-0 z-40 w-full border-b border-zinc-200/50 bg-white/70 backdrop-blur-md dark:border-zinc-800/50 dark:bg-zinc-950/70">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        
        {/* Branding */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-500/20 dark:bg-indigo-500 dark:shadow-indigo-400/10">
            <Wallet className="h-5.5 w-5.5 animate-pulse" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-2xl">
              Apex<span className="bg-gradient-to-r from-indigo-600 to-violet-500 bg-clip-text text-transparent dark:from-indigo-400 dark:to-violet-400">Finance</span>
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-4">
          
          {/* Connection Status Badge */}
          <div className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border transition-all duration-300 ${
            isFirebaseConfigured 
              ? "bg-emerald-50/80 border-emerald-200/50 text-emerald-700 dark:bg-emerald-950/20 dark:border-emerald-800/30 dark:text-emerald-400"
              : "bg-indigo-50/80 border-indigo-200/50 text-indigo-700 dark:bg-indigo-950/20 dark:border-indigo-800/30 dark:text-indigo-400"
          }`}>
            <span className="relative flex h-2 w-2">
              <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
                isFirebaseConfigured ? "bg-emerald-400" : "bg-indigo-400"
              }`}></span>
              <span className={`relative inline-flex h-2 w-2 rounded-full ${
                isFirebaseConfigured ? "bg-emerald-500" : "bg-indigo-500"
              }`}></span>
            </span>
            <span className="hidden sm:inline">
              {isFirebaseConfigured ? "Cloud Sync Active" : "Local Sandbox Mode"}
            </span>
            <span className="inline sm:hidden">
              {isFirebaseConfigured ? "Cloud" : "Sandbox"}
            </span>
            {isFirebaseConfigured ? (
              <CloudLightning className="h-3.5 w-3.5" />
            ) : (
              <Database className="h-3.5 w-3.5" />
            )}
          </div>

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="group relative flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200/50 bg-zinc-50 text-zinc-600 transition-all duration-300 hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-800/50 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            aria-label="Toggle Theme"
          >
            <div className="relative h-5 w-5 overflow-hidden">
              <Sun className={`absolute h-5 w-5 transition-all duration-500 ease-out transform ${
                theme === "dark" 
                  ? "translate-y-0 rotate-0 opacity-100 scale-100" 
                  : "-translate-y-8 -rotate-90 opacity-0 scale-50"
              }`} />
              <Moon className={`absolute h-5 w-5 transition-all duration-500 ease-out transform ${
                theme === "light" 
                  ? "translate-y-0 rotate-0 opacity-100 scale-100" 
                  : "translate-y-8 rotate-90 opacity-0 scale-50"
              }`} />
            </div>
          </button>

        </div>
      </div>
    </nav>
  );
}
