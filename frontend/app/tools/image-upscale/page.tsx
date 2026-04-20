"use client";

import { type FormEvent, useState } from "react";
import { useToolStatus } from "@/hooks/useToolStatus";
import ImageUpscaleCard from "@/components/tools/ImageUpscaleCard";
import TaskOverlay from "@/components/TaskOverlay";

export default function ImageUpscalePage() {
  const {
    status,
    adViews,
    setAdViews,
    setStatus,
    apiBaseUrl,
    loadingStatus,
  } = useToolStatus();
  
  const [working, setWorking] = useState(false);
  const [taskId, setTaskId] = useState<string | null>(null);

  const THRESHOLD = 4;

  const handleUpscale = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setWorking(true);
    try {
      const response = await fetch(`${apiBaseUrl}/tools/image/upscale`, {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      if (!response.ok) throw new Error("Request failed");
      const data = await response.json();
      setTaskId(data.task_id);
    } catch (error) {
      console.error(error);
      alert("Upscaling failed.");
    } finally {
      setWorking(false);
    }
  };

  return (
    <div className="flex flex-col items-center">
      <div className="w-full max-w-2xl">
        <div className="mb-12 text-center sm:text-left">
          <p className="text-xs font-black uppercase tracking-widest text-neon-cyan animate-neon-pulse mb-3">
            Neural Resolution Module
          </p>
          <h2 className="text-4xl font-black text-white sm:text-6xl tracking-tighter leading-none italic uppercase">
            IMAGE_
            <span className="text-neon-cyan">UPSCALER</span>
          </h2>
          <p className="mt-6 text-zinc-400 text-lg max-w-xl leading-relaxed">
            Harnessing multi-factor super-resolution to breathe 
            <span className="text-white"> pixel-perfect life </span> 
            into your media.
          </p>
        </div>

        <div className="glass p-1 rounded-[2.5rem] border-white/5 shadow-2xl relative">
          <div className="absolute inset-0 rounded-[2.5rem] border border-neon-cyan/20 pointer-events-none" />
          
          <div className="bg-zinc-950/40 rounded-[2.4rem] overflow-hidden">
            <div className="p-10">
              {loadingStatus ? (
                <div className="h-64 flex flex-col items-center justify-center text-zinc-500 font-mono gap-4">
                  <div className="h-1 w-32 bg-zinc-800 rounded-full overflow-hidden">
                    <div className="h-full bg-neon-cyan animate-shimmer w-full" />
                  </div>
                  SYNCHRONIZING_CORES...
                </div>
              ) : (
                <ImageUpscaleCard
                  onSubmit={handleUpscale}
                  disabled={working}
                  isWorking={working}
                />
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
