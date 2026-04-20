"use client";

import { type FormEvent } from "react";

type ImageUpscaleCardProps = {
  onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  disabled: boolean;
  isWorking: boolean;
};

export default function ImageUpscaleCard({
  onSubmit,
  disabled,
  isWorking,
}: ImageUpscaleCardProps) {
  return (
    <div className="relative group/card">
      {/* Premium HUD Overlay */}
      <div className="absolute -inset-0.5 bg-gradient-to-r from-neon-cyan/20 to-neon-purple/20 rounded-[2.5rem] blur opacity-0 group-hover/card:opacity-100 transition duration-1000 group-hover/card:duration-200" />
      
      <div className="relative glass p-6 rounded-[2rem] border border-white/5 space-y-6">
        <div className="flex justify-between items-start border-b border-white/5 pb-4">
           <div className="space-y-1">
              <p className="text-[10px] font-black uppercase tracking-widest text-neon-cyan">Vision_Enhancement_v2.0</p>
              <h3 className="text-xl font-black text-white">Super-Resolution</h3>
              <div className="flex gap-2">
                 <span className="px-2 py-0.5 rounded-md bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/20 text-[8px] font-black uppercase tracking-tighter">LANCZOS_BITSTREAM</span>
                 <span className="px-2 py-0.5 rounded-md bg-white/5 text-zinc-500 border border-white/5 text-[8px] font-black uppercase tracking-tighter">HIFI_DETAIL</span>
              </div>
           </div>
           <div className="w-12 h-12 rounded-2xl bg-zinc-950 border border-white/5 flex items-center justify-center text-xl shadow-inner">✨</div>
        </div>

        <form className="space-y-6" onSubmit={onSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             {/* Media Source */}
             <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Imaging Source</label>
                <div className="relative">
                  <input
                    type="file"
                    name="file"
                    accept="image/*"
                    required
                    className="block w-full text-[10px] file:mr-3 file:rounded-xl file:border-0 file:bg-zinc-800 file:px-3 file:py-2 file:text-zinc-300 file:font-black hover:file:bg-zinc-700 transition-all border border-white/5 rounded-2xl bg-zinc-950/40 p-1"
                  />
                </div>
             </div>

             {/* Output Configuration */}
             <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Export Container</label>
                <select
                  name="output_format"
                  defaultValue=""
                  className="w-full bg-zinc-950/40 border border-white/5 rounded-2xl px-3 py-2.5 text-[11px] font-bold text-white outline-none focus:border-neon-cyan transition-all appearance-none cursor-pointer"
                >
                  <option value="">Original (Auto)</option>
                  <option value="png">PNG (Lossless)</option>
                  <option value="webp">WEBP (Optimized)</option>
                  <option value="jpeg">JPEG (Standard)</option>
                </select>
             </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
             <div className="space-y-1.5 col-span-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Scale</label>
                <select
                  name="scale"
                  defaultValue="2.0"
                  className="w-full bg-zinc-950/40 border border-white/5 rounded-2xl px-3 py-2.5 text-[11px] font-bold text-white outline-none focus:border-neon-cyan transition-all"
                >
                  <option value="2.0">2x</option>
                  <option value="3.0">3x</option>
                  <option value="4.0">4x</option>
                </select>
             </div>
             <div className="space-y-1.5 col-span-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Denoise</label>
                <select
                  name="denoise"
                  defaultValue="true"
                  className="w-full bg-zinc-950/40 border border-white/5 rounded-2xl px-3 py-2.5 text-[11px] font-bold text-white outline-none focus:border-neon-cyan transition-all"
                >
                  <option value="true">Active</option>
                  <option value="false">Off</option>
                </select>
             </div>
             <div className="space-y-1.5 col-span-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Sharpen</label>
                <select
                  name="sharpen"
                  defaultValue="false"
                  className="w-full bg-zinc-950/40 border border-white/5 rounded-2xl px-3 py-2.5 text-[11px] font-bold text-white outline-none focus:border-neon-cyan transition-all"
                >
                  <option value="false">Soft</option>
                  <option value="true">High-Def</option>
                </select>
             </div>
             <div className="space-y-1.5 col-span-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Luma</label>
                <select
                  name="brightness"
                  defaultValue="1.0"
                  className="w-full bg-zinc-950/40 border border-white/5 rounded-2xl px-3 py-2.5 text-[11px] font-bold text-white outline-none focus:border-neon-cyan transition-all"
                >
                  <option value="1.0">1.0x</option>
                  <option value="1.1">1.1x</option>
                  <option value="1.2">1.2x</option>
                </select>
             </div>
          </div>

          <button
            type="submit"
            disabled={disabled}
            className="group relative w-full py-4 rounded-2xl bg-white text-black text-xs font-black uppercase tracking-widest hover:bg-neon-cyan hover:text-white transition-all duration-300 shadow-xl overflow-hidden active:scale-[0.98]"
          >
            <span className="relative z-10">{isWorking ? "ENHANCING_DETAIL..." : "RESTORE_RESOLUTION"}</span>
            <div className="absolute inset-x-0 bottom-0 h-1 bg-black/10 group-hover:bg-white/20 transition-all" />
          </button>
        </form>

        <div className="pt-4 border-t border-white/5">
           <p className="text-[9px] text-zinc-500 font-medium leading-relaxed italic text-center">
             Utilizing professional Lanczos interpolation with high-frequency detail recovery.
           </p>
        </div>
      </div>
    </div>
  );
}
