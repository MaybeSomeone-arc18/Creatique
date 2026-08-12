// app/page.tsx
"use client";

import { useState } from "react";
import UploadScreen from "@/components/UploadScreen";
import VibeScreen from "@/components/VibeScreen";
import CreateScreen from "@/components/CreateScreen";
import DownloadScreen from "@/components/DownloadScreen";
import type { PresetId } from "@/types";

type Screen = "upload" | "vibe" | "create" | "download";

export default function Home() {
  const [screen, setScreen] = useState<Screen>("upload");
  
  const [publicId, setPublicId] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [vibeText, setVibeText] = useState<string>("");
  const [quote, setQuote] = useState<string>("");
  const [presetId, setPresetId] = useState<PresetId | null>(null);
  const [finalImageUrl, setFinalImageUrl] = useState<string | null>(null);

  const handleUploaded = (result: { publicId: string; secureUrl: string }) => {
    setPublicId(result.publicId);
    setImageUrl(result.secureUrl);
    setScreen("vibe");
  };

  const handleVibeSubmit = (vibe: string) => {
    setVibeText(vibe);
    setScreen("create");
  };

  const handleCreated = (finalUrl: string, selectedQuote: string, selectedPreset: PresetId) => {
    setFinalImageUrl(finalUrl);
    setQuote(selectedQuote);
    setPresetId(selectedPreset);
    setScreen("download");
  };

  const handleRestart = () => {
    setScreen("upload");
    setPublicId(null);
    setImageUrl(null);
    setVibeText("");
    setQuote("");
    setPresetId(null);
    setFinalImageUrl(null);
  };

  return (
    <main className="min-h-[100dvh] flex items-center justify-center bg-[#0A0A0A] text-neutral-50 font-sans antialiased selection:bg-neutral-800">
      <div className="w-full max-w-md px-6 py-8 flex flex-col h-[100dvh] md:h-auto md:min-h-[600px]">
        {screen === "upload" && <UploadScreen onUploaded={handleUploaded} />}
        
        {screen === "vibe" && (
          <VibeScreen 
            imageUrl={imageUrl} 
            onVibeSubmit={handleVibeSubmit} 
            onBack={() => setScreen("upload")}
          />
        )}

        {screen === "create" && publicId && (
          <CreateScreen 
            publicId={publicId} 
            vibeText={vibeText} 
            onCreated={handleCreated} 
          />
        )}

        {screen === "download" && (
          <DownloadScreen 
            initialImageUrl={finalImageUrl}
            publicId={publicId!}
            quote={quote}
            initialPresetId={presetId!}
            onRestart={handleRestart} 
          />
        )}
      </div>
    </main>
  );
}
