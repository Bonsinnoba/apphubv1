"use client";

import { useState } from "react";
import { useHistory } from "@/hooks/useHistory";

type HistoryDrawerProps = {
  open: boolean;
  onClose: () => void;
};

function formatTime(timestamp: number) {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return new Date(timestamp).toLocaleDateString();
}

export default function HistoryDrawer({ open, onClose }: HistoryDrawerProps) {
  const { history, clearHistory, deleteItem, isLoading } = useHistory();
  const [toast, setToast] = useState<string | null>(null);

  const copyToClipboard = (shareId: string) => {
    // Determine API base URL (Backend handles /share/...)
    const apiBase = window.location.origin.includes(":3000") 
      ? window.location.origin.replace(":3000", ":8000") 
      : window.location.origin;
    
    const link = `${apiBase}/share/${shareId}`;
    navigator.clipboard.writeText(link);
    setToast("Share link copied to clipboard!");
    setTimeout(() => setToast(null), 3000);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[200] flex justify-end animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-zinc-950/60 backdrop-blur-sm" onClick={onClose} />
      
      {toast && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[300] glass px-6 py-3 rounded-2xl border-neon-accent/30 shadow-neon-accent/20 animate-in slide-in-from-bottom-4">
          <p className="text-xs font-bold text-white tracking-widest uppercase">{toast}</p>
        </div>
      )}

      <div className="relative w-full max-w-md h-full glass border-l border-white/10 shadow-2xl animate-in slide-in-from-right duration-500">
        <div className="p-8 h-full flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-xl font-black text-white">Neural History</h2>
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Process Log (50 Max)</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={clearHistory}
                className="px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-[10px] font-bold text-red-500 hover:bg-red-500/20 transition-all"
              >
                CLEAR
              </button>
              <button
                onClick={onClose}
                className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-white/5 transition-all text-white"
              >
                 ✕
              </button>
            </div>
          </div>

          <div className="flex-grow overflow-y-auto pr-2 space-y-4 custom-scrollbar">
            {isLoading ? (
               <div className="h-full flex items-center justify-center">
                  <div className="h-8 w-8 border-2 border-neon-accent/30 border-t-neon-accent animate-spin rounded-full glow-cyan" />
               </div>
            ) : history.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-30">
                <span className="text-4xl mb-4">📭</span>
                <p className="text-sm font-bold text-white">No logs found</p>
                <p className="text-xs text-zinc-500 mt-1">Start processing to see history</p>
              </div>
            ) : (
              history.map((item) => (
                <div key={item.id} className="group relative glass p-4 rounded-2xl border-white/5 hover:border-neon-accent/30 transition-all hover:bg-white/5">
                  <div className="flex items-start justify-between">
                    <div className="flex-grow">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-black text-neon-accent uppercase tracking-tighter text-glow">
                          {item.toolName}
                        </span>
                        <div className={`h-1.5 w-1.5 rounded-full ${item.status === 'success' ? 'bg-green-500 glow-emerald' : 'bg-red-500'}`} />
                      </div>
                      <h3 className="text-xs font-bold text-white mb-2">
                        {Object.values(item.params).slice(0, 3).join(", ")}
                      </h3>
                      <div className="flex items-center justify-between mt-1">
                        <p className="text-[10px] text-zinc-500 font-medium">
                           {formatTime(new Date(item.timestamp).getTime())}
                        </p>
                        <div className="flex gap-2">
                          {item.shareId && (
                             <button
                               onClick={(e) => {
                                 e.stopPropagation();
                                 copyToClipboard(item.shareId!);
                               }}
                               className="text-[9px] font-black text-neon-accent bg-neon-accent/10 px-2 py-1 rounded hover:bg-neon-accent/20 transition-all border border-neon-accent/20"
                             >
                               SHARE
                             </button>
                          )}
                          <button
                             onClick={(e) => {
                               e.stopPropagation();
                               deleteItem(item.id);
                             }}
                             className="text-[9px] font-black text-red-500 hover:text-red-400 transition-all opacity-0 group-hover:opacity-100"
                           >
                             DELETE
                           </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-8 pt-6 border-t border-white/5">
             <p className="text-[10px] text-zinc-600 text-center font-bold uppercase tracking-widest">
                Data persists in neural IndexedDB storage
             </p>
          </div>
        </div>
      </div>
    </div>
  );
}
