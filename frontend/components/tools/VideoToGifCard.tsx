import { type FormEvent } from "react";

import ToolCard from "@/components/tools/ToolCard";

type VideoToGifCardProps = {
  onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  disabled: boolean;
  isWorking: boolean;
};

export default function VideoToGifCard({ onSubmit, disabled, isWorking }: VideoToGifCardProps) {
  return (
    <ToolCard icon="GIF" title="Video to GIF" description="Turn short videos into optimized GIFs.">
      <form className="space-y-2" onSubmit={onSubmit}>
        <input
          type="file"
          name="file"
          accept="video/*"
          multiple
          required
          className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-200 file:px-3 file:py-2"
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            name="fps"
            type="number"
            min={1}
            max={30}
            defaultValue={10}
            className="rounded-lg border border-zinc-300 p-2 text-sm"
          />
          <input
            name="max_width"
            type="number"
            min={64}
            max={1920}
            defaultValue={480}
            className="rounded-lg border border-zinc-300 p-2 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={disabled}
          className="w-full rounded-lg bg-zinc-900 px-3 py-2 text-sm font-semibold text-white disabled:bg-zinc-400"
        >
          {isWorking ? "Converting..." : "Convert & Download GIF"}
        </button>
      </form>
    </ToolCard>
  );
}
