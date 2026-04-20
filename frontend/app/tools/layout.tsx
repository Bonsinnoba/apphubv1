"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TOOL_METADATA } from "@/constants/tools";

export default function ToolLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const currentTool = TOOL_METADATA.find((t) => t.href === pathname);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-neon-purple/30">
      {/* Tool Navigation Header */}
      <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-zinc-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="group flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 border border-white/10 transition hover:bg-white/10"
            >
              <span className="text-xl transition group-hover:-translate-x-0.5">←</span>
            </Link>
            <div>
              <h1 className="text-lg font-bold tracking-tight">
                {currentTool?.title ?? "Tool Hub"}
              </h1>
              <p className="hidden text-xs text-zinc-500 sm:block">
                Professional Suite
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="hidden h-8 w-px bg-white/10 sm:block" />
            <div className="px-3 py-1.5 rounded-full glass border-neon-purple/30 text-[10px] uppercase tracking-widest font-bold text-neon-purple animate-neon-pulse">
              System Active
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="relative animate-in fade-in slide-in-from-bottom-4 duration-700">
          {children}
        </div>
      </main>

      {/* Aesthetic Background Elements */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] h-[40%] w-[40%] rounded-full bg-neon-purple/5 blur-[120px]" />
        <div className="absolute top-[20%] -right-[10%] h-[30%] w-[30%] rounded-full bg-neon-blue/5 blur-[100px]" />
      </div>
    </div>
  );
}
