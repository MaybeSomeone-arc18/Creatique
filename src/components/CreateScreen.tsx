// components/CreateScreen.tsx
"use client";

import { useEffect, useState } from "react";
import { buildFinalImageUrl } from "@/lib/style-presets";
import type { PresetId } from "@/types";
import ScreenFrame from "./ScreenFrame";

interface CreateScreenProps {
  publicId: string;
  vibeText: string;
  onCreated: (finalUrl: string, quote: string, presetId: PresetId) => void;
}

export default function CreateScreen({ publicId, vibeText, onCreated }: CreateScreenProps) {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function processImage() {
      try {
        const res = await fetch("/api/vibe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ vibe: vibeText }),
        });

        if (!res.ok) throw new Error("Failed to process vibe");
        const data = await res.json();
        console.log("[CreateScreen] vibe API response:", {
          quote: data.quote,
          preset: data.preset,
          presetId: data.presetId,
          quoteSource: data.quoteSource,
        });
        
        const finalUrl = buildFinalImageUrl({
          publicId,
          quote: data.quote,
          presetId: data.preset,
        });

        const img = new Image();
        img.src = finalUrl;
        img.onload = () => {
          if (mounted) onCreated(finalUrl, data.quote, data.preset);
        };
        img.onerror = () => {
          if (mounted) onCreated(finalUrl, data.quote, data.preset);
        };

      } catch (err) {
        console.error(err);
        if (mounted) setError("Something went wrong while shaping the moment.");
      }
    }

    processImage();

    return () => {
      mounted = false;
    };
  }, [publicId, vibeText, onCreated]);

  return (
    <ScreenFrame
      title="Let it sink in."
      subtitle="Generating your mood..."
    >
      <div className="flex flex-col items-center gap-8 justify-center w-full h-full">
        <div className="w-full max-w-[320px] aspect-[4/5] rounded-[24px] bg-[#0f0f0f] border border-[#1a1a1a] flex flex-col items-center justify-center relative overflow-hidden">
          {/* Subtle shimmer/pulse gradient over the placeholder */}
          <div className="absolute inset-0 bg-gradient-to-tr from-[#161616] via-[#222222] to-[#161616] animate-pulse opacity-60" />
          
          <div className="relative flex flex-col items-center gap-6 z-10">
            <div className="w-8 h-8 border-[3px] border-[#333333] border-t-neutral-300 rounded-full animate-spin" />
            <p className="text-neutral-400 text-sm tracking-wide font-medium animate-pulse">
              Vibing your photo...
            </p>
          </div>
        </div>
        
        {error && <p className="text-[#e2a8a8] text-[13px] text-center">{error}</p>}
      </div>
    </ScreenFrame>
  );
}
