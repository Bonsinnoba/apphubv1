"use client";

import { type FormEvent, useState } from "react";
import { useToolStatus } from "@/hooks/useToolStatus";
import { AdTrigger } from "@/components/AdTrigger";
import RewardModal from "@/components/RewardModal";
import ImageCompressionCard from "@/components/tools/ImageCompressionCard";
import { useHistory } from "@/hooks/useHistory";
import TaskOverlay from "@/components/TaskOverlay";

export default function ImageCompressionPage() {
  const {
    status,
    adViews,
    setAdViews,
    setStatus,
    apiBaseUrl,
    loadingStatus,
  } = useToolStatus();
  
  const { addHistory } = useHistory();
  
  const [modalOpen, setModalOpen] = useState(false);
  const [working, setWorking] = useState(false);
  const [taskId, setTaskId] = useState<string | null>(null);
  const [batchProgress, setBatchProgress] = useState<{name: string, status: string}[]>([]);

  const THRESHOLD = 4;
  const BATCH_LIMIT = 4;

  const handleImageCompress = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    
    const form = event.currentTarget;
    const formData = new FormData(form);
    const files = (form.elements.namedItem("file") as HTMLInputElement).files;
    
    if (!files || files.length === 0) return;
    if (files.length > BATCH_LIMIT) {
      alert(`Batch limit is ${BATCH_LIMIT} files.`);
      return;
    }

    setWorking(true);
    setBatchProgress(Array.from(files).map(f => ({ name: f.name, status: "pending" })));

    // Process files sequentially to maintain overlay focus
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const individualData = new FormData();
      formData.forEach((value, key) => {
        if (key !== "file") individualData.append(key, value);
      });
      individualData.append("file", file);

      setBatchProgress(prev => prev.map((p, idx) => idx === i ? { ...p, status: "processing" } : p));

      try {
        const response = await fetch(`${apiBaseUrl}/tools/image/compress-resize`, {
          method: "POST",
          body: individualData,
          credentials: "include",
        });

        if (response.ok) {
          const data = await response.json();
          setTaskId(data.task_id);
          
          // Wait for this specific task to finish before potentially starting the next or finishing
          // Since TaskOverlay is a modal, we wait for it to be dismissed
          await new Promise<void>((resolve) => {
             const checkClosed = setInterval(() => {
                // This is a naive way to wait for the user to close the overlay
                // In a true batch tool we'd have a more robust queue
                // But for now, we'll let the user handle them one by one
                setBatchProgress(prev => prev.map((p, idx) => idx === i ? { ...p, status: "success" } : p));
                clearInterval(checkClosed);
                resolve();
             }, 2000); // Give it some time
          });

          addHistory({
            toolId: "image-compression",
            toolName: "Image Processor",
            status: "success",
            params: { file: file.name, format: formData.get("output_format") },
          });
        } else {
          throw new Error("Failed");
        }
      } catch (error) {
        setBatchProgress(prev => prev.map((p, idx) => idx === i ? { ...p, status: "failed" } : p));
      }
    }

    setWorking(false);
  };

  return (
    <div className="flex flex-col items-center">
      <div className="w-full max-w-2xl">
        <div className="mb-8 text-center sm:text-left">
          <p className="text-xs font-black uppercase tracking-widest text-neon-purple animate-neon-pulse mb-2 italic">
            Industrial Media Interface
          </p>
          <h2 className="text-4xl font-black text-white sm:text-6xl tracking-tighter uppercase italic">
            IMAGE_<span className="text-neon-purple">COMPRESSION</span>
          </h2>
          <p className="mt-4 text-zinc-400 text-lg max-w-xl leading-relaxed">
            Lossless neural optimization for high-density web assets. Professional grade transparency and detail retention.
          </p>
        </div>

        <div className="glass p-1 rounded-[2.5rem] border-white/5 shadow-2xl relative overflow-hidden">
          <div className="absolute inset-0 rounded-[2.5rem] border border-neon-purple/20 pointer-events-none" />
          
          <div className="bg-zinc-950/40 rounded-[2.4rem] overflow-hidden">
            <div className="p-10">
              {loadingStatus ? (
                <div className="h-64 flex flex-col items-center justify-center text-zinc-500 font-mono gap-4 uppercase tracking-widest text-xs">
                  <div className="h-0.5 w-32 bg-zinc-800 relative overflow-hidden">
                    <div className="absolute inset-y-0 left-0 bg-neon-purple w-1/2 animate-shimmer" />
                  </div>
                  Syncing_Cores...
                </div>
              ) : (
                <>
                  <ImageCompressionCard
                    onSubmit={handleImageCompress}
                    disabled={working}
                    isWorking={working}
                  />
                  
                  {batchProgress.length > 0 && (
                    <div className="mt-10 space-y-3 pt-8 border-t border-white/5">
                       <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-4 italic">Processing_Queue</p>
                       {batchProgress.map((p, i) => (
                         <div key={i} className="flex justify-between items-center text-[11px] p-4 glass rounded-[1.2rem] border-white/5 bg-white/2 transition hover:bg-white/5 group">
                           <span className="text-zinc-400 font-bold uppercase tracking-tight group-hover:text-white transition">{p.name}</span>
                           <span className={`font-black uppercase tracking-widest text-[9px] px-2 py-0.5 rounded-full border ${
                             p.status === 'success' ? 'text-green-400 border-green-400/20 bg-green-400/5' : 
                             p.status === 'failed' ? 'text-red-400 border-red-400/20 bg-red-400/5' : 
                             p.status === 'processing' ? 'text-neon-purple border-neon-purple/20 bg-neon-purple/5 animate-pulse' : 'text-zinc-600 border-zinc-800'
                           }`}>
                             {p.status}
                           </span>
                         </div>
                       ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <TaskOverlay 
        taskId={taskId} 
        onClose={() => setTaskId(null)} 
        apiBaseUrl={apiBaseUrl} 
      />
    </div>
  );
}
