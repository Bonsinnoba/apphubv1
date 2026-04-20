"use client";

type IncrementResponse = {
  guest_id: string;
  ad_views: number;
  status: "locked" | "unlocked";
};

type AdTriggerProps = {
  onComplete: (result: IncrementResponse) => void;
  setWatching: (watching: boolean) => void;
  apiBaseUrl: string;
};

export async function simulateRewardedVideo(ms = 1800): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

export async function AdTrigger({ onComplete, setWatching, apiBaseUrl }: AdTriggerProps) {
  setWatching(true);
  try {
    // Replace this simulation with the real ad-network callback when integrating SDK.
    await simulateRewardedVideo();

    const response = await fetch(`${apiBaseUrl}/ads/increment`, {
      method: "POST",
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error(`Increment failed with status ${response.status}`);
    }

    const payload = (await response.json()) as IncrementResponse;
    onComplete(payload);
  } finally {
    setWatching(false);
  }
}
