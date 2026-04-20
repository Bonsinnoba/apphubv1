"use client";

import { type FormEvent, useState } from "react";
import { useToolStatus } from "@/hooks/useToolStatus";
import BackgroundRemoverCard from "@/components/tools/BackgroundRemoverCard";
import TaskOverlay from "@/components/TaskOverlay";

export default function BackgroundRemoverPage() {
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

  const downloadResult = async (response: Response, fallbackFileName: string) => {
    if (!response.ok) throw new Error(`Request failed: ${response.status}`);
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fallbackFileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const handleBackgroundRemove = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setWorking(true);
    try {
      const response = await fetch(`${apiBaseUrl}/tools/background-remove`, {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Request failed with status ${response.status}: ${errorText}`);
      }
      
      const data = await response.json();
      setTaskId(data.task_id);
    } catch (error: any) {
      console.error("Submission error details:", error);
      alert(`Background removal failed: ${error.message}`);
    } finally {
      setWorking(false);
    }
  };

  return (
    <div className="flex flex-col items-center">
      <div className="w-full max-w-2xl">
        <div className="mb-8 text-center sm:text-left">
          <p className="text-xs font-bold uppercase tracking-widest text-neon-pink animate-neon-pulse mb-2">
            Vision Processing Module
          </p>
          <h2 className="text-4xl font-black text-white sm:text-5xl">
            Background Remover
          </h2>
          <p className="mt-4 text-zinc-400 text-lg max-w-xl">
            Advanced neural-engine subject isolation. Clean, pro-grade PNG transparency in one click.
          </p>
        </div>

        <div className="glass p-1 rounded-3xl border-white/5 shadow-2xl relative">
          <div className="absolute inset-0 rounded-3xl border border-neon-pink/20 pointer-events-none" />
          
          <div className="bg-zinc-900/50 rounded-[22px] overflow-hidden">
            <div className="p-8">
              {loadingStatus ? (
                <div className="h-64 flex items-center justify-center text-zinc-500 font-mono">
                  INITIALIZING_NEURAL_ENGINE...
                </div>
              ) : (
                <BackgroundRemoverCard
                  onSubmit={handleBackgroundRemove}
                  disabled={working}
                  isWorking={working}
                />
              )}
            </div>


          </div>
        </div>
      </div>


    </div>
  );
}
