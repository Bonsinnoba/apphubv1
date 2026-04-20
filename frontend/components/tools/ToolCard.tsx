"use client";

import { type ReactNode } from "react";

type ToolCardProps = {
  icon: string;
  title: string;
  description: string;
  children: ReactNode;
  activeColor?: "purple" | "blue" | "pink" | "cyan";
};

export default function ToolCard({ 
  icon, 
  title, 
  description, 
  children,
  activeColor = "purple"
}: ToolCardProps) {
  const colorMap = {
    purple: "border-neon-purple/20 shadow-neon-purple/20 shadow-[0_0_30px_rgba(191,90,242,0.15)]",
    blue: "border-neon-blue/20 shadow-neon-blue/20 shadow-[0_0_30px_rgba(10,132,255,0.15)]",
    pink: "border-neon-pink/20 shadow-neon-pink/20 shadow-[0_0_30px_rgba(255,55,95,0.15)]",
    cyan: "border-neon-cyan/20 shadow-neon-cyan/20 shadow-[0_0_30px_rgba(94,241,255,0.15)]",
  };

  const iconBgMap = {
    purple: "bg-neon-purple/20 text-neon-purple glow-purple",
    blue: "bg-neon-blue/20 text-neon-blue glow-blue",
    pink: "bg-neon-pink/20 text-neon-pink glow-pink",
    cyan: "bg-neon-cyan/20 text-neon-cyan glow-cyan",
  };

  return (
    <section className={`rounded-3xl glass p-6 transition-all duration-300 ${colorMap[activeColor]}`}>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl font-bold ${iconBgMap[activeColor]} border border-white/5`}>
            {icon}
          </span>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">{title}</h2>
            <p className="text-xs text-zinc-500 font-medium">{description}</p>
          </div>
        </div>
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}
