"use client";

import { useState } from "react";
import { TOOL_METADATA } from "@/constants/tools";
import GridCard from "@/components/tools/GridCard";
import { useToolStatus } from "@/hooks/useToolStatus";
import RewardModal from "@/components/RewardModal";

export default function Home() {
  const {
    status,
    adViews,
    fetchStatus,
    apiBaseUrl,
  } = useToolStatus();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isWatching, setIsWatching] = useState(false);

  const handleWatchAd = async () => {
    setIsWatching(true);
    try {
      const response = await fetch(`${apiBaseUrl}/ads/increment`, {
        method: "POST",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to increment ads");
      await fetchStatus();
    } catch (error) {
      console.error(error);
      alert("Failed to sync reward. Please try again.");
    } finally {
      setIsWatching(false);
    }
  };

  return (
    <main className="min-h-screen text-white selection:bg-neon-cyan/30">
      {/* Premium Hero Section */}
      <div className="relative isolate px-6 pt-14 lg:px-8">
        {/* Background Gradients */}
        <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80">
          <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-neon-purple to-neon-blue opacity-20 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]" />
        </div>

        <div className="mx-auto max-w-2xl py-24 sm:py-32">
          <div className="text-center">
            <div className="inline-flex items-center rounded-full px-3 py-1 text-xs font-bold leading-6 ring-1 ring-white/10 glass mb-8 text-neon-cyan animate-pulse">
              New: Background Removal Engine 2.0
            </div>
            <h1 className="text-5xl font-black tracking-tight text-white sm:text-7xl">
              Future of <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-purple via-neon-blue to-neon-cyan">Web Utility.</span>
            </h1>
            <p className="mt-6 text-lg leading-8 text-zinc-400 max-w-xl mx-auto">
              Professional-grade tools for developers, creators, and enthusiasts. Neural Acceleration, gated by rewards.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <a href="#grid" className="rounded-full bg-white px-8 py-3.5 text-sm font-black text-black shadow-sm hover:bg-zinc-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white transition-all transform hover:scale-105">
                Explore Tool Suite
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Discovery Grid */}
      <section id="grid" className="mx-auto max-w-7xl px-6 pb-24 sm:px-8 lg:px-12 scroll-mt-32">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-3xl font-black tracking-tight">The Suite</h2>
            <p className="text-zinc-500 mt-1">High-performance micro-apps</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {TOOL_METADATA.map((tool) => (
            <GridCard
              key={tool.id}
              tool={tool}
              status={status}
              onLockedClick={() => setIsModalOpen(true)}
            />
          ))}
        </div>
      </section>

      <RewardModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onWatchAd={handleWatchAd}
        adViews={adViews}
        status={status}
        isWatching={isWatching}
      />



      {/* Footer Decoration */}
      <div className="absolute inset-x-0 top-[calc(100%-13rem)] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[calc(100%-30rem)]">
        <div className="relative left-[calc(50%+3rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 bg-gradient-to-tr from-neon-pink to-neon-purple opacity-10 sm:left-[calc(50%+36rem)] sm:w-[72.1875rem]" />
      </div>
    </main>
  );
}
