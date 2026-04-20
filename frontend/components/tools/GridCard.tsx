"use client";

import Link from "next/link";
import { type ToolMetadata } from "@/constants/tools";

type GridCardProps = {
  tool: ToolMetadata;
  status: "locked" | "unlocked";
  onLockedClick: () => void;
};

export default function GridCard({ tool, status, onLockedClick }: GridCardProps) {

  const colorClasses = {
    purple: "from-neon-purple/20 to-transparent border-neon-purple/50",
    blue: "from-neon-blue/20 to-transparent border-neon-blue/50",
    pink: "from-neon-pink/20 to-transparent border-neon-pink/50",
    cyan: "from-neon-cyan/20 to-transparent border-neon-cyan/50",
  };

  const Content = (
    <div className={`group relative h-full w-full overflow-hidden rounded-[2rem] border-2 bg-zinc-900/40 transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl ${colorClasses[tool.color]}`}>
      {/* Background Gradient/Placeholder */}
      <div className={`absolute inset-0 bg-gradient-to-br ${colorClasses[tool.color]} opacity-20`} />
      
      {/* Tool Info Overlay */}
      <div className="absolute inset-0 flex flex-col justify-end p-6 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent">
        <div className="flex items-center gap-3 mb-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 backdrop-blur-md border border-white/20 text-xs font-bold text-white">
            {tool.icon}
          </span>
          <div className="flex flex-col">
            <h3 className="text-xl font-black text-white tracking-tight leading-none group-hover:text-neon-cyan transition-colors">
              {tool.title}
            </h3>
            {tool.isFree && status === "locked" && (
              <span className="text-[10px] font-black text-green-500 uppercase tracking-widest mt-1 animate-pulse">Free Access</span>
            )}
          </div>
        </div>
        <p className="text-xs text-zinc-400 line-clamp-2 mb-4 pr-12">
          {tool.description}
        </p>
 
        {/* Status Indicator (Always Active) */}
        <div className="absolute top-6 right-6">
          <div className="h-2 w-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)]" />
        </div>
      </div>

      {/* "Use" Button Overlay (matches reference image) */}
      <div className="absolute bottom-6 right-6">
        <div className="rounded-xl px-5 py-2 bg-neon-purple text-xs font-black text-white transform translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 shadow-neon-purple">
          USE
        </div>
      </div>
    </div>
  );

  const isLocked = !tool.isFree && status === "locked";

  const handleClick = (e: React.MouseEvent) => {
    if (isLocked) {
      e.preventDefault();
      onLockedClick();
    }
  };

  return (
    <Link 
      href={tool.href} 
      className={`block h-[300px] ${isLocked ? "cursor-not-allowed" : ""}`}
      onClick={handleClick}
    >
      {Content}
    </Link>
  );
}
