"use client";

import { type FormEvent, useState } from "react";
import { useToolStatus } from "@/hooks/useToolStatus";
import { useHistory } from "@/hooks/useHistory";
import VideoToGifCard from "@/components/tools/VideoToGifCard";
import TaskOverlay from "@/components/TaskOverlay";

export default function VideoToGifPage() {
  const {
    status,
    adViews,
    setAdViews,
    setStatus,
    apiBaseUrl,
    loadingStatus,
  } = useToolStatus();
  
  const { addHistory } = useHistory();
  
  const [working, setWorking] = useState(false);
  const [taskId, setTaskId] = useState<string | null>(null);

  const THRESHOLD = 4;
  const BATCH_LIMIT = 2; // Strict limit for video processing

  const downloadResult = async (response: Response, fallbackFileName: string) => {
    if (!response.ok) throw new Error(`Request failed: ${response.status}`);
    const shareId = response.headers.get("X-Share-ID");
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fallbackFileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    return shareId;
  };

  const handleVideoToGif = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);
    const files = (form.elements.namedItem("file") as HTMLInputElement).files;
    
    if (!files || files.length === 0) return;

    setWorking(true);
    try {
      const response = await fetch(`${apiBaseUrl}/tools/video/to-gif`, {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!response.ok) throw new Error("Request failed");
      const data = await response.json();
      setTaskId(data.task_id);
      
      addHistory({
        toolId: "video-to-gif",
        toolName: "Video Converter",
        status: "success",
        params: { video: files[0].name, fps: formData.get("fps") },
      });
    } catch (error) {
      console.error(error);
      alert("Video conversion failed.");
    } finally {
      setWorking(false);
    }
  };

  return (
    <div className="flex flex-col items-center">
      <div className="w-full max-w-2xl">
        <div className="mb-8 text-center sm:text-left">
          <p className="text-xs font-bold uppercase tracking-widest text-neon-blue animate-neon-pulse mb-2">
            Dynamic Motion Tool
          </p>
          <h2 className="text-4xl font-black text-white sm:text-5xl">
            Video to GIF
          </h2>
          <p className="mt-4 text-zinc-400 text-lg max-w-xl">
            Transform short video clips into high-quality, shareable GIF animations in seconds.
          </p>
        </div>

        <div className="glass p-1 rounded-3xl border-white/5 shadow-2xl relative">
          <div className="absolute inset-0 rounded-3xl border border-neon-blue/20 pointer-events-none" />
          
          <div className="bg-zinc-900/50 rounded-[22px] overflow-hidden">
            <div className="p-8">
              {loadingStatus ? (
                <div className="h-64 flex items-center justify-center text-zinc-500 font-mono">
                  PARSING_VIDEO_STREAM...
                </div>
              ) : (
                <>
                <VideoToGifCard
                  onSubmit={handleVideoToGif}
                  disabled={working}
                  isWorking={working}
                />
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
