import { type FormEvent } from "react";

import ToolCard from "@/components/tools/ToolCard";

type BackgroundRemoverCardProps = {
  onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  disabled: boolean;
  isWorking: boolean;
  result?: { share_id: string; filename: string } | null;
};

export default function BackgroundRemoverCard({
  onSubmit,
  disabled,
  isWorking,
}: BackgroundRemoverCardProps) {
  return (
    <div className="relative group/card">
      {/* Premium HUD Overlay */}
      <div className="absolute -inset-0.5 bg-gradient-to-r from-neon-pink/20 to-neon-purple/20 rounded-[2.5rem] blur opacity-0 group-hover/card:opacity-100 transition duration-1000 group-hover/card:duration-200" />
      
      <div className="relative glass p-6 rounded-[2rem] border border-white/5 space-y-6">
        <div className="flex justify-between items-start border-b border-white/5 pb-4">
           <div className="space-y-1">
              <p className="text-[10px] font-black uppercase tracking-widest text-neon-pink">Vision_Module_v2.0</p>
              <h3 className="text-xl font-black text-white">Subject Isolation</h3>
              <div className="flex gap-2">
                 <span className="px-2 py-0.5 rounded-md bg-neon-pink/10 text-neon-pink border border-neon-pink/20 text-[8px] font-black uppercase tracking-tighter">AI_MATTING_ENABLED</span>
                 <span className="px-2 py-0.5 rounded-md bg-white/5 text-zinc-500 border border-white/5 text-[8px] font-black uppercase tracking-tighter">AUTOSAVE_OFF</span>
              </div>
           </div>
           <div className="w-12 h-12 rounded-2xl bg-zinc-950 border border-white/5 flex items-center justify-center text-xl shadow-inner">👁️</div>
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
                  defaultValue="png"
                  className="w-full bg-zinc-950/40 border border-white/5 rounded-2xl px-3 py-2.5 text-[11px] font-bold text-white outline-none focus:border-neon-pink transition-all appearance-none cursor-pointer"
                >
                  <option value="png">PNG (Lossless / Alpha)</option>
                  <option value="webp">WEBP (Alpha / Opt)</option>
                  <option value="jpeg">JPEG (Solid / Comp)</option>
                </select>
             </div>
          </div>

          {/* Advanced Visual Props */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Neural Engine</label>
                <select
                  name="model"
                  defaultValue="u2net"
                  className="w-full bg-zinc-950/40 border border-white/5 rounded-2xl px-3 py-2.5 text-[11px] font-bold text-white outline-none focus:border-neon-pink transition-all"
                >
                  <option value="u2net">Pro Mode (Hybrid Network)</option>
                  <option value="u2netp">Fast Mode (Small Model)</option>
                  <option value="u2net_human_seg">Human Specialist</option>
                </select>
             </div>
             <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Matting Edge</label>
                <select
                  name="alpha_matting"
                  defaultValue="false"
                  className="w-full bg-zinc-950/40 border border-white/5 rounded-2xl px-3 py-2.5 text-[11px] font-bold text-white outline-none focus:border-neon-pink transition-all"
                >
                  <option value="false">Standard (Hard Edge)</option>
                  <option value="true">Professional (Soft Feather)</option>
                </select>
             </div>
          </div>

          <button
            type="submit"
            disabled={disabled}
            className="group relative w-full py-4 rounded-2xl bg-white text-black text-xs font-black uppercase tracking-widest hover:bg-neon-pink hover:text-white transition-all duration-300 shadow-xl overflow-hidden active:scale-[0.98]"
          >
            <span className="relative z-10">{isWorking ? "PROCESSING_SUBJECT..." : "DETACH_BACKGROUND"}</span>
            <div className="absolute inset-x-0 bottom-0 h-1 bg-black/10 group-hover:bg-white/20 transition-all" />
          </button>
        </form>

        <div className="pt-4 border-t border-white/5">
           <p className="text-[9px] text-zinc-500 font-medium leading-relaxed italic text-center">
             Powered by rembg-tensor-core. Model initialization occurs on first execution.
           </p>
        </div>
      </div>
    </div>
  );
}
