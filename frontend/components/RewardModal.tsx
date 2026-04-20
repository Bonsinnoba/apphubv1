"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

type RewardModalProps = {
  open: boolean;
  onClose: () => void;
  onWatchAd: () => void; 
  adViews: number;
  threshold?: number;
  status: string;
  isWatching: boolean;
};

export default function RewardModal({
  open,
  onClose,
  onWatchAd,
  adViews,
  threshold = 4,
  status,
  isWatching,
}: RewardModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !open) return null;

  const progress = Math.min((adViews / threshold) * 100, 100);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-zinc-950/80 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative w-full max-w-md overflow-hidden rounded-[2.5rem] glass border-neon-purple/30 shadow-2xl p-8 text-center animate-in zoom-in-95 duration-300">
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full hover:bg-white/5 text-zinc-500 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="absolute top-0 left-0 w-full h-1 bg-white/5 overflow-hidden">
           <div 
             className="h-full bg-gradient-to-r from-neon-purple to-neon-blue transition-all duration-1000"
             style={{ width: `${progress}%` }}
           />
        </div>

        <div className="mt-4 flex justify-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-neon-purple/10 border border-neon-purple/20 text-3xl animate-neon-pulse glow-purple">
                🎁
            </span>
        </div>

        <h2 className="mt-6 text-2xl font-black text-white">Unlock Module</h2>
        <p className="mt-2 text-sm text-zinc-400 font-medium">
          Support the hub and gain permanent access to all professional tools in this session.
        </p>

        <div className="mt-8 space-y-4">
          <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">
              <span className="font-mono">Progress_Status</span>
              <span>{adViews} / {threshold}</span>
            </div>
            <div className="h-3 w-full rounded-full bg-black/40 overflow-hidden border border-white/5">
              <div 
                className="h-full bg-gradient-to-r from-neon-purple to-neon-blue transition-all duration-500 glow-purple"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <button
            onClick={onWatchAd}
            disabled={isWatching || status === "unlocked"}
            className="w-full rounded-2xl bg-white px-6 py-4 text-sm font-black text-black transition hover:scale-[1.02] hover:bg-zinc-200 active:scale-95 disabled:bg-zinc-600 disabled:text-zinc-400 shadow-xl"
          >
            {isWatching ? "STREAMING_REWARD..." : status === "unlocked" ? "ACCESS_GRANTED" : "WATCH AD FOR PROGRESS"}
          </button>
          
          <p className="text-[10px] text-zinc-600 font-mono uppercase tracking-tighter opacity-50">
            Session Verification ID: {Math.random().toString(36).substring(7).toUpperCase()}
          </p>
        </div>
      </div>
    </div>
  );
}
