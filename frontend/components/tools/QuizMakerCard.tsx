import { type FormEvent } from "react";

export type QuizQuestion = {
  question: string;
  options: string[];
  answer: string;
};

export type QuizMakerResponse = {
  questions: QuizQuestion[];
};

type QuizMakerCardProps = {
  onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  disabled: boolean;
  isWorking: boolean;
  result: QuizMakerResponse | null;
};

export default function QuizMakerCard({
  onSubmit,
  disabled,
  isWorking,
  result,
}: QuizMakerCardProps) {
  return (
    <div className="relative group/card">
      {/* Premium HUD Overlay */}
      <div className="absolute -inset-0.5 bg-gradient-to-r from-neon-blue/20 to-neon-cyan/20 rounded-[2.5rem] blur opacity-0 group-hover/card:opacity-100 transition duration-1000 group-hover/card:duration-200" />
      
      <div className="relative glass p-6 rounded-[2rem] border border-white/5 space-y-6">
        <div className="flex justify-between items-start border-b border-white/5 pb-4">
           <div className="space-y-1">
              <p className="text-[10px] font-black uppercase tracking-widest text-neon-blue">Intelligence_Module_v2.0</p>
              <h3 className="text-xl font-black text-white">Knowledge Engine</h3>
              <div className="flex gap-2">
                 <span className="px-2 py-0.5 rounded-md bg-neon-blue/10 text-neon-blue border border-neon-blue/20 text-[8px] font-black uppercase tracking-tighter">CONCEPT_MAPPING_ON</span>
                 <span className="px-2 py-0.5 rounded-md bg-white/5 text-zinc-500 border border-white/5 text-[8px] font-black uppercase tracking-tighter">HIFI_GENERATION</span>
              </div>
           </div>
           <div className="w-12 h-12 rounded-2xl bg-zinc-950 border border-white/5 flex items-center justify-center text-xl shadow-inner">🧠</div>
        </div>

        <form className="space-y-6" onSubmit={onSubmit}>
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Knowledge Source (Text/Notes)</label>
            <textarea
              name="topic_text"
              required
              rows={4}
              placeholder="Paste your course notes, technical documentation, or topic description here for AI concept extraction..."
              className="w-full bg-zinc-950/40 border border-white/5 rounded-2xl p-4 text-[11px] text-white focus:border-neon-blue outline-none transition-all placeholder:text-zinc-700 font-mono resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Question Volume</label>
                <select
                  name="question_count"
                  defaultValue="5"
                  className="w-full bg-zinc-950/40 border border-white/5 rounded-2xl px-3 py-2.5 text-[11px] font-bold text-white outline-none focus:border-neon-blue transition-all"
                >
                  <option value="3">3 (Quick Check)</option>
                  <option value="5">5 (Standard Quiz)</option>
                  <option value="10">10 (Comprehensive)</option>
                </select>
             </div>
             <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Intelligence Level</label>
                <select
                  disabled
                  className="w-full bg-zinc-950/40 border border-white/5 rounded-2xl px-3 py-2.5 text-[11px] font-bold text-zinc-600 outline-none transition-all"
                >
                  <option value="pro">Pro Mapping (Active)</option>
                </select>
             </div>
          </div>

          <button
            type="submit"
            disabled={disabled}
            className="group relative w-full py-4 rounded-2xl bg-white text-black text-xs font-black uppercase tracking-widest hover:bg-neon-blue hover:text-white transition-all duration-300 shadow-xl overflow-hidden active:scale-[0.98]"
          >
            <span className="relative z-10">{isWorking ? "EXTRACTING_CONCEPTS..." : "GENERATE_INTELLIGENCE"}</span>
            <div className="absolute inset-x-0 bottom-0 h-1 bg-black/10 group-hover:bg-white/20 transition-all" />
          </button>
        </form>

        {/* Result Preview (if any) */}
        {result && result.questions.length > 0 && (
          <div className="pt-6 border-t border-white/10 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="flex items-center gap-2 mb-2">
                <div className="w-1.5 h-1.5 rounded-full bg-neon-blue" />
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white">Generated_Output</p>
             </div>
             
             <div className="space-y-3 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                {result.questions.map((q, idx) => (
                  <div key={idx} className="bg-zinc-950/40 border border-white/5 rounded-xl p-4 space-y-2">
                    <p className="text-[11px] font-bold text-white leading-relaxed">
                      <span className="text-neon-blue mr-2">#{idx+1}</span>
                      {q.question}
                    </p>
                    <div className="grid grid-cols-1 gap-1.5 pl-4">
                      {q.options.map((opt, oIdx) => (
                        <div key={oIdx} className="flex items-center gap-2">
                          <div className={`w-1 h-1 rounded-full ${opt === q.answer ? 'bg-neon-blue' : 'bg-zinc-800'}`} />
                          <p className={`text-[10px] ${opt === q.answer ? 'text-neon-blue font-bold' : 'text-zinc-500'}`}>{opt}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
             </div>
          </div>
        )}

        <div className="pt-4 border-t border-white/5 flex justify-between items-center">
           <p className="text-[9px] text-zinc-600 font-medium italic">
             Concept mapping leverages TF-IDF adaptive extraction.
           </p>
           <div className="flex gap-2">
              <div className="w-1 h-1 rounded-full bg-neon-blue animate-pulse" />
              <div className="w-1 h-1 rounded-full bg-zinc-800" />
           </div>
        </div>
      </div>
    </div>
  );
}
