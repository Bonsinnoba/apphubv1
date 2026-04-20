"use client";

import { useState } from "react";
import Link from "next/link";
import HistoryDrawer from "@/components/HistoryDrawer";

export default function AppHeader() {
  const [historyOpen, setHistoryOpen] = useState(false);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-[100] px-6 py-4 flex items-center justify-between glass border-b border-white/[0.08] bg-zinc-950/30 backdrop-blur-2xl">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-xs font-black tracking-widest text-white hover:text-neon-accent transition-colors glow-cyan text-glow">
            APPHUB // v2.0
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setHistoryOpen(true)}
            className="px-4 py-2 rounded-xl text-[10px] font-black tracking-widest text-zinc-400 hover:text-white transition-colors bg-white/5 hover:bg-white/10 border border-white/5"
          >
            HISTORY
          </button>
        </div>
      </header>
      <HistoryDrawer open={historyOpen} onClose={() => setHistoryOpen(false)} />
    </>
  );
}
