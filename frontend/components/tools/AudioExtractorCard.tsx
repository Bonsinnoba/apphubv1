import { type FormEvent } from "react";

type AudioExtractorCardProps = {
  onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  disabled: boolean;
  isWorking: boolean;
};

export default function AudioExtractorCard({ onSubmit, disabled, isWorking }: AudioExtractorCardProps) {
  return (
    <div className="relative group/card">
      {/* Premium HUD Overlay */}
      <div className="absolute -inset-0.5 bg-gradient-to-r from-neon-purple/20 to-neon-pink/20 rounded-[2.5rem] blur opacity-0 group-hover/card:opacity-100 transition duration-1000 group-hover/card:duration-200" />
      
      <div className="relative glass p-6 rounded-[2rem] border border-white/5 space-y-6">
        <div className="flex justify-between items-start border-b border-white/5 pb-4">
           <div className="space-y-1">
              <p className="text-[10px] font-black uppercase tracking-widest text-neon-purple">Audio_Mastering_v2.0</p>
              <h3 className="text-xl font-black text-white">HIFI Extraction</h3>
              <div className="flex gap-2">
                 <span className="px-2 py-0.5 rounded-md bg-neon-purple/10 text-neon-purple border border-neon-purple/20 text-[8px] font-black uppercase tracking-tighter">LAME_ENCODER_ON</span>
                 <span className="px-2 py-0.5 rounded-md bg-white/5 text-zinc-500 border border-white/5 text-[8px] font-black uppercase tracking-tighter">48KHZ_MASTERING</span>
              </div>
           </div>
           <div className="w-12 h-12 rounded-2xl bg-zinc-950 border border-white/5 flex items-center justify-center text-xl shadow-inner">🎵</div>
        </div>

        <form className="space-y-6" onSubmit={onSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             {/* Media Source */}
             <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Video Source (MP4)</label>
                <div className="relative">
                  <input
                    type="file"
                    name="file"
                    accept="video/mp4,video/quicktime,video/x-msvideo"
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
                  defaultValue="mp3"
                  className="w-full bg-zinc-950/40 border border-white/5 rounded-2xl px-3 py-2.5 text-[11px] font-bold text-white outline-none focus:border-neon-purple transition-all appearance-none cursor-pointer"
                >
                  <option value="mp3">MP3 (Universal High-Bitrate)</option>
                  <option value="wav">WAV (Lossless / Studio)</option>
                  <option value="aac">AAC (MPEG-4 Advanced)</option>
                </select>
             </div>
          </div>

          <div className="space-y-1.5">
             <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Bitrate Density</label>
             <select
               name="bitrate"
               defaultValue="192k"
               className="w-full bg-zinc-950/40 border border-white/5 rounded-2xl px-3 py-2.5 text-[11px] font-bold text-white outline-none focus:border-neon-purple transition-all"
             >
               <option value="128k">128kbps (Standard Quality)</option>
               <option value="192k">192kbps (Studio High)</option>
               <option value="256k">256kbps (Extreme Density)</option>
               <option value="320k">320kbps (Audiophile Max)</option>
             </select>
          </div>

          <button
            type="submit"
            disabled={disabled}
            className="group relative w-full py-4 rounded-2xl bg-white text-black text-xs font-black uppercase tracking-widest hover:bg-neon-purple hover:text-white transition-all duration-300 shadow-xl overflow-hidden active:scale-[0.98]"
          >
            <span className="relative z-10">{isWorking ? "MASTERING_TRACKS..." : "EXTRACT_HIFI_AUDIO"}</span>
            <div className="absolute inset-x-0 bottom-0 h-1 bg-black/10 group-hover:bg-white/20 transition-all" />
          </button>
        </form>

        <div className="pt-4 border-t border-white/5">
           <p className="text-[9px] text-zinc-500 font-medium leading-relaxed italic text-center">
             Powered by libmp3lame and FFmpeg. Audio streams are isolated without video re-encoding where possible.
           </p>
        </div>
      </div>
    </div>
  );
}
