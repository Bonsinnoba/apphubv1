"use client";

import { useEffect, useMemo, useState } from "react";

export type ToolStatusResponse = {
  guest_id: string;
  ad_views: number;
  status: "locked" | "unlocked";
};

export function useToolStatus() {
  const [adViews, setAdViews] = useState(0);
  const [status, setStatus] = useState<"locked" | "unlocked">("locked");
  const [loadingStatus, setLoadingStatus] = useState(true);

  const apiBaseUrl = useMemo(
    () => process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000",
    [],
  );

  const fetchStatus = async () => {
    setLoadingStatus(true);
    try {
      const response = await fetch(`${apiBaseUrl}/tools/check-status`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Status check failed");
      const payload = (await response.json()) as ToolStatusResponse;
      setAdViews(payload.ad_views);
      setStatus(payload.status);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingStatus(false);
    }
  };

  useEffect(() => {
    void fetchStatus();
  }, [apiBaseUrl]);

  return {
    adViews,
    status,
    setStatus,
    setAdViews,
    loadingStatus,
    apiBaseUrl,
    fetchStatus,
  };
}
