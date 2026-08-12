// components/VibeScreen.tsx
"use client";

import { useState } from "react";
import ScreenFrame from "./ScreenFrame";

interface VibeScreenProps {
  imageUrl: string | null;
  onVibeSubmit: (vibe: string) => void;
  onBack: () => void;
}

export default function VibeScreen({ imageUrl, onVibeSubmit, onBack }: VibeScreenProps) {
  const [vibe, setVibe] = useState("");

  const handleSubmit = () => {
    if (vibe.trim().length > 0) {
      onVibeSubmit(vibe.trim());
    }
  };

  const actionSlot = (
    <>
      <button
        disabled={vibe.trim().length === 0}
        onClick={handleSubmit}
        className="w-full bg-white text-[#0A0A0A] px-6 py-[14px] rounded-full text-[15px] font-medium active:scale-[0.98] transition-transform disabled:opacity-50 disabled:active:scale-100"
      >
        Generate mood
      </button>
      <button 
        onClick={onBack}
        className="text-neutral-500 text-[13px] hover:text-neutral-300 transition-colors mt-2"
      >
        Start over
      </button>
    </>
  );

  return (
    <ScreenFrame
      title="Name the feeling."
      subtitle="A single word or a memory."
      actionSlot={actionSlot}
    >
      <div className="flex flex-col items-center w-full max-w-[320px] justify-center gap-8">
        {imageUrl && (
          <div className="w-16 h-16 rounded-full overflow-hidden border border-[#2a2a2a] bg-[#141414]">
            <img 
              src={imageUrl} 
              alt="Preview" 
              className="w-full h-full object-cover" 
            />
          </div>
        )}
        
        <textarea
          className="w-full bg-transparent text-[22px] text-center text-neutral-50 placeholder-neutral-700 focus:outline-none resize-none"
          rows={2}
          placeholder="e.g. late night city drives..."
          value={vibe}
          onChange={(e) => setVibe(e.target.value)}
          maxLength={80}
          autoComplete="off"
          autoFocus
        />
      </div>
    </ScreenFrame>
  );
}
