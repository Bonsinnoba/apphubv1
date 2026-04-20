"use client";

import { type FormEvent, useState } from "react";
import { useToolStatus } from "@/hooks/useToolStatus";
import { useHistory } from "@/hooks/useHistory";
import SeoAuditorCard, { type SeoAuditResult, type SeoCompareResult } from "@/components/tools/SeoAuditorCard";
import TaskOverlay from "@/components/TaskOverlay";

export default function SeoAuditorPage() {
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
  const [result, setResult] = useState<SeoAuditResult | null>(null);
  const [compareResult, setCompareResult] = useState<SeoCompareResult | null>(null);
  const [isCompare, setIsCompare] = useState(false);

  const handleSeoAudit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const url1 = String(formData.get("url1") ?? "");
    const url2 = String(formData.get("url2") ?? "");
    
    setWorking(true);
    setResult(null);

    try {
      const endpoint = isCompare ? "/tools/seo/compare" : "/tools/seo-auditor";
      const params = isCompare 
        ? `url1=${encodeURIComponent(url1)}&url2=${encodeURIComponent(url2)}` 
        : `url=${encodeURIComponent(url1)}`;

      // Use the new async endpoint
      const response = await fetch(`${apiBaseUrl}${endpoint}?${params}`, {
        method: "POST",
        credentials: "include",
      });
      
      if (!response.ok) throw new Error("SEO audit failed");
      const data = await response.json();
      setTaskId(data.task_id);
      
      addHistory({
        toolId: "seo-auditor",
        toolName: "SEO Audit",
        status: "success",
        params: { url: url1 },
      });
    } catch (error) {
      console.error(error);
      alert("SEO processing failed.");
    } finally {
      setWorking(false);
    }
  };

  return (
    <div className="flex flex-col items-center min-h-[80vh]">
      <div className="w-full max-w-2xl px-4">
        <div className="mb-12 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neon-blue/10 border border-neon-blue/20 mb-4 animate-pulse">
            <span className="w-2 h-2 rounded-full bg-neon-blue shadow-[0_0_8px_rgba(0,195,255,0.8)]" />
            <p className="text-[10px] font-black uppercase tracking-widest text-neon-blue">
              Professional Grade Audit
            </p>
          </div>
          <h2 className="text-5xl font-black text-white sm:text-6xl leading-tight">
            SEO Auditor
          </h2>
          <p className="mt-4 text-zinc-400 text-lg max-w-xl">
            Deep-crawl analysis of site architecture, meta-structure, and social graph optimization.
          </p>
        </div>

        <div className="glass p-1 rounded-3xl border-white/5 shadow-2xl relative mb-20">
          <div className="absolute inset-0 rounded-3xl border border-white/10 pointer-events-none" />
          
          <div className="bg-zinc-900/40 rounded-[22px] overflow-hidden backdrop-blur-md">
            <div className="p-8">
              {loadingStatus ? (
                <div className="h-64 flex flex-col items-center justify-center space-y-4 font-mono">
                  <div className="w-12 h-12 border-2 border-neon-blue/20 border-t-neon-blue rounded-full animate-spin" />
                  <p className="text-zinc-500 text-xs animate-pulse">BOOTING_AUDIT_ENGINE...</p>
                </div>
              ) : (
                <SeoAuditorCard
                  onSubmit={handleSeoAudit}
                  disabled={working}
                  isWorking={working}
                  result={result}
                  compareResult={compareResult}
                  isCompare={isCompare}
                  onToggleCompare={setIsCompare}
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
        onSuccess={(data) => {
          if (isCompare) {
            setCompareResult(data as SeoCompareResult);
          } else {
            setResult(data as SeoAuditResult);
          }
          setTaskId(null);
        }}
      />

    </div>
  );
}
