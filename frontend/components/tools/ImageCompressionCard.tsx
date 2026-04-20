"use client";

import { type FormEvent, useState } from "react";

type ImageCompressionCardProps = {
  onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  disabled: boolean;
  isWorking: boolean;
};

export default function ImageCompressionCard({
  onSubmit,
  disabled,
  isWorking,
}: ImageCompressionCardProps) {
  const [useTargetSize, setUseTargetSize] = useState(false);

  return (
    <div className="relative group/card">
      {/* Premium HUD Overlay */}
      <div className="absolute -inset-0.5 bg-gradient-to-r from-neon-green/20 to-neon-cyan/20 rounded-[2.5rem] blur opacity-0 group-hover/card:opacity-100 transition duration-1000 group-hover/card:duration-200" />
      
      <div className="relative glass p-6 rounded-[2rem] border border-white/5 space-y-6">
        <div className="flex justify-between items-start border-b border-white/5 pb-4">
           <div className="space-y-1">
              <p className="text-[10px] font-black uppercase tracking-widest text-neon-green">Media_Optimization_v2.0</p>
              <h3 className="text-xl font-black text-white">Advanced Compressor</h3>
              <div className="flex gap-2">
                 <span className="px-2 py-0.5 rounded-md bg-neon-green/10 text-neon-green border border-neon-green/20 text-[8px] font-black uppercase tracking-tighter">ITERATIVE_PASS_ENABLED</span>
                 <span className="px-2 py-0.5 rounded-md bg-white/5 text-zinc-500 border border-white/5 text-[8px] font-black uppercase tracking-tighter">BATCH_MODE_SUPPORT</span>
              </div>
           </div>
           <div className="w-12 h-12 rounded-2xl bg-zinc-950 border border-white/5 flex items-center justify-center text-xl shadow-inner">📉</div>
        </div>

        <form className="space-y-6" onSubmit={onSubmit}>
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Payload Source (Batch Support)</label>
            <div className="relative">
              <input
                type="file"
                name="file"
                accept="image/*"
                multiple
                required
                className="block w-full text-[10px] file:mr-3 file:rounded-xl file:border-0 file:bg-zinc-800 file:px-3 file:py-2 file:text-zinc-300 file:font-black hover:file:bg-zinc-700 transition-all border border-white/5 rounded-2xl bg-zinc-950/40 p-1"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Max X-Bound</label>
                <input
                  name="max_width"
                  type="number"
                  defaultValue={1920}
                  className="w-full bg-zinc-950/40 border border-white/5 rounded-2xl px-3 py-2.5 text-[11px] font-bold text-white outline-none focus:border-neon-green transition-all"
                />
             </div>
             <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Max Y-Bound</label>
                <input
                  name="max_height"
                  type="number"
                  defaultValue={1080}
                  className="w-full bg-zinc-950/40 border border-white/5 rounded-2xl px-3 py-2.5 text-[11px] font-bold text-white outline-none focus:border-neon-green transition-all"
                />
             </div>
          </div>

          <div className="space-y-4 rounded-3xl bg-zinc-950/40 border border-white/5 p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Optimization_Logic</p>
              <button
                type="button"
                onClick={() => setUseTargetSize(!useTargetSize)}
                className="text-[10px] font-black uppercase tracking-widest text-neon-green hover:underline decoration-2 underline-offset-4"
              >
                {useTargetSize ? "Mode_Quality_%" : "Mode_Target_Size"}
              </button>
            </div>

            {useTargetSize ? (
              <div className="space-y-1.5">
                <p className="text-[9px] text-zinc-600 italic mb-2">Algorithm will run up to 7 binary-search passes to match byte-count target.</p>
                <div className="relative">
                  <input
                    name="target_kb"
                    type="number"
                    placeholder="E.G. 500 KB"
                    required
                    className="w-full bg-zinc-900/50 border border-neon-green/30 focus:border-neon-green rounded-2xl px-3 py-3 text-[11px] font-bold text-white outline-none transition-all placeholder:text-zinc-800"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-neon-green/50">KB</div>
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <p className="text-[9px] text-zinc-600 italic mb-2">Perceptual quality mapping (1 = Smallest, 95 = Visually Lossless).</p>
                <input
                  name="quality"
                  type="number"
                  min={1}
                  max={95}
                  defaultValue={80}
                  className="w-full bg-zinc-900/50 border border-white/5 focus:border-neon-green rounded-2xl px-3 py-2.5 text-[11px] font-bold text-white outline-none transition-all"
                />
              </div>
            )}
          </div>

          <div className="space-y-1.5">
             <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Export Container</label>
             <select
               name="output_format"
               defaultValue="webp"
               className="w-full bg-zinc-950/40 border border-white/5 rounded-2xl px-3 py-2.5 text-[11px] font-bold text-white outline-none focus:border-neon-green transition-all"
             >
               <option value="webp">WEBP (Adaptive Optimized)</option>
               <option value="jpeg">JPEG (Universal Standard)</option>
               <option value="png">PNG (Non-Destructive)</option>
               <option value="tiff">TIFF (Production Grade)</option>
               <option value="ico">ICO (Legacy Favicon)</option>
             </select>
          </div>

          <button
            type="submit"
            disabled={disabled}
            className="group relative w-full py-4 rounded-2xl bg-white text-black text-xs font-black uppercase tracking-widest hover:bg-neon-green hover:text-white transition-all duration-300 shadow-xl overflow-hidden active:scale-[0.98]"
          >
            <span className="relative z-10">{isWorking ? "EXECUTING_PIPELINE..." : "PROCESS_ASSETS"}</span>
            <div className="absolute inset-x-0 bottom-0 h-1 bg-black/10 group-hover:bg-white/20 transition-all" />
          </button>
        </form>

        <div className="pt-4 border-t border-white/5 flex justify-between items-center">
           <p className="text-[9px] text-zinc-600 font-medium italic">
             Multi-threaded resizing with iterative compression passes.
           </p>
           <div className="flex gap-2">
              <div className="w-1 h-1 rounded-full bg-neon-green animate-pulse" />
           </div>
        </div>
      </div>
    </div>
  );
}
