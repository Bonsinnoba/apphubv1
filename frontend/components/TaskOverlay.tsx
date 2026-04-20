"use client";

import { useState, useEffect } from "react";
import { X, Loader2, Download, Play, Trophy } from "lucide-react";

type TaskOverlayProps = {
  taskId: string | null;
  onClose: () => void;
  apiBaseUrl: string;
  onSuccess?: (data: any) => void;
};

const AD_PHASE_DURATION = 2000;
const SYNC_MESSAGES = [
  "Synchronizing Neural Buffers...",
  "Warming Inference Engines...",
  "Connecting to GPU Cluster...",
  "Authenticating Sponsorship...",
  "Neural Sync Complete."
];

export default function TaskOverlay({ taskId, onClose, apiBaseUrl, onSuccess }: TaskOverlayProps) {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<"processing" | "completed" | "failed">("processing");
  const [error, setError] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(true);
  const [syncProgress, setSyncProgress] = useState(0);

  const syncMessageIndex = Math.min(
    Math.floor((syncProgress / 100) * SYNC_MESSAGES.length),
    SYNC_MESSAGES.length - 1
  );
  const currentStatus = isSyncing 
    ? SYNC_MESSAGES[syncMessageIndex]
    : "Processing Task...";

  useEffect(() => {
    if (!taskId) return;
    
    // Simulate Ad/Sync Phase
    setIsSyncing(true);
    setSyncProgress(0);
    const syncInterval = setInterval(() => {
      setSyncProgress(prev => {
        if (prev >= 100) {
          clearInterval(syncInterval);
          setIsSyncing(false);
          return 100;
        }
        return prev + 2;
      });
    }, AD_PHASE_DURATION / 50);

    const eventSource = new EventSource(`${apiBaseUrl}/progress/${taskId}`);

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.progress !== undefined) {
        setProgress(data.progress);
        if (data.progress === 100) {
          setStatus("completed");
          eventSource.close();
          
          // Auto-fetch JSON if onSuccess is provided
          if (onSuccess) {
            fetch(`${apiBaseUrl}/result/${taskId}`)
              .then(res => res.json())
              .then(resultData => onSuccess(resultData))
              .catch(err => console.error("Auto-fetch result failed:", err));
          }
        } else if (data.progress === -1) {
          setStatus("failed");
          setError("Processing failed. Please try again.");
          eventSource.close();
        }
      }
    };

    eventSource.onerror = () => {
      eventSource.close();
      // We don't immediately set error because SSE might reconnect, 
      // but if it stays closed we'll handle it.
    };

    return () => {
      clearInterval(syncInterval);
      eventSource.close();
    };
  }, [taskId, apiBaseUrl]);

  const handleDownload = async () => {
    if (!taskId) return;
    try {
      const res = await fetch(`${apiBaseUrl}/result/${taskId}`);
      if (!res.ok) throw new Error("Result not found");

      // Attempt to extract filename from Content-Disposition header
      const contentDisposition = res.headers.get("Content-Disposition");
      let filename = `neon_result_${taskId.slice(0, 8)}`;
      let extension = "bin";

      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?(.+?)"?$/);
        if (match && match[1]) {
          filename = match[1];
          // If the header gives us the full filename, we don't need a fallback extension
          extension = ""; 
        }
      }

      const blob = await res.blob();
      
      // If we still just have a generic filename/extension, try to infer from Blob type
      if (extension === "bin" && blob.type) {
        const typeParts = blob.type.split("/");
        if (typeParts.length === 2 && typeParts[1] !== "octet-stream") {
          const detectedExt = typeParts[1].replace("jpeg", "jpg");
          extension = detectedExt;
        }
      }

      const finalFilename = extension ? `${filename}.${extension}` : filename;

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = finalFilename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("Failed to download result.");
    }
  };

  if (!taskId) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-zinc-950/80 backdrop-blur-xl animate-in fade-in duration-500">
      <div className="relative w-full max-w-4xl p-1 bg-gradient-to-br from-neon-purple to-neon-cyan rounded-[2.5rem] shadow-[0_0_100px_rgba(0,0,0,0.5)]">
        <div className="bg-zinc-900 rounded-[2.4rem] overflow-hidden">
          
          <div className="flex flex-col md:flex-row h-full">
            {/* Left Column: Progress & Status */}
            <div className="flex-1 p-10 flex flex-col justify-between border-b md:border-b-0 md:border-r border-white/5">
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <div className="h-3 w-3 rounded-full bg-neon-cyan animate-pulse glow-cyan" />
                  <span className="text-xs font-black uppercase tracking-widest text-zinc-400">Task Processing</span>
                </div>
                
                <h2 className="text-4xl font-black text-white mb-2 italic">
                  ENHANCING_
                  <span className="text-neon-cyan">MEDIA</span>
                </h2>
                <p className="text-zinc-500 text-sm font-mono uppercase tracking-tighter">
                  Task ID: {taskId.slice(0, 18)}...
                </p>
              </div>

              <div className="my-12">
                <div className="flex justify-between items-end mb-4">
                  <span className="text-5xl font-black text-white italic tracking-tighter leading-none text-glow">
                    {isSyncing ? syncProgress : progress}%
                  </span>
                  <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">
                    {currentStatus}
                  </span>
                </div>
                
                <div className="h-4 w-full bg-zinc-800 rounded-full overflow-hidden border border-white/5 p-1 shadow-neon-cyan/20">
                  <div 
                    className={`h-full bg-gradient-to-r ${isSyncing ? 'from-neon-purple to-neon-pink' : 'from-neon-purple via-neon-cyan to-white'} rounded-full transition-all duration-700 ease-out glow-cyan`}
                    style={{ width: `${isSyncing ? syncProgress : progress}%` }}
                  />
                </div>
              </div>

              <div className="flex gap-4">
                {status === "completed" ? (
                  <button 
                    onClick={handleDownload}
                    className="flex-1 flex items-center justify-center gap-2 bg-white text-zinc-950 px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl"
                  >
                    <Download className="w-5 h-5" />
                    Download Result
                  </button>
                ) : (
                  <button 
                    disabled 
                    className="flex-1 flex items-center justify-center gap-2 bg-zinc-800 text-zinc-500 px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest opacity-50 cursor-not-allowed border border-white/5"
                  >
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processing...
                  </button>
                )}
                
                <button 
                  onClick={onClose}
                  className="p-4 rounded-2xl bg-zinc-800/50 border border-white/5 text-zinc-400 hover:text-white transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Right Column: Ad Space (The requested feature) */}
            <div className="w-full md:w-[380px] bg-zinc-950 p-8 flex flex-col items-center justify-center text-center relative overflow-hidden group">
              {/* Ad Decoration */}
              <div className="absolute inset-0 bg-gradient-to-b from-neon-purple/10 to-transparent pointer-events-none" />
              
              <div className="mb-6 h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10">
                <Play className="w-6 h-6 text-neon-purple fill-neon-purple" />
              </div>

              <h3 className="text-xl font-black text-white mb-4 leading-tight">
                UNLOCK PREMIUM<br />
                <span className="text-neon-purple italic">GENERATIVE_MODELS</span>
              </h3>
              
              <div className="w-full aspect-video rounded-[2rem] bg-zinc-800 border-2 border-white/5 flex flex-col items-center justify-center p-6 mb-6 shadow-2xl relative overflow-hidden group-hover:border-neon-purple/50 transition-colors">
                <div className="text-neon-purple text-xs font-mono mb-2 animate-pulse">#AD_SPONSOR</div>
                <div className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest">Sponsored Content Module</div>
                {/* Visual Placeholder for Ad */}
                <div className="absolute inset-0 bg-gradient-to-br from-neon-purple/20 via-transparent to-neon-cyan/20 animate-pulse pointer-events-none" />
              </div>

              <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-black mb-8 opacity-60">
                Ads keep our neural engines free for everyone
              </p>

              <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                <div className="h-full bg-neon-purple animate-shimmer w-full" />
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}
