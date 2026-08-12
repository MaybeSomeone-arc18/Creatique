// components/DownloadScreen.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import ScreenFrame from "./ScreenFrame";
import { buildFinalImageUrl, buildThumbnailUrl, CLOUDINARY_PRESETS } from "@/lib/style-presets";
import type { PresetId } from "@/types";

interface DownloadScreenProps {
  initialImageUrl: string | null;
  publicId: string;
  quote: string;
  initialPresetId: PresetId;
  onRestart: () => void;
}

const PRESET_GLOWS: Record<PresetId, string> = {
  golden: "shadow-[0_0_40px_-10px_rgba(251,146,60,0.3)]",
  mist: "shadow-[0_0_40px_-10px_rgba(203,213,225,0.3)]",
  noir: "shadow-[0_0_40px_-10px_rgba(255,255,255,0.15)]",
  bloom: "shadow-[0_0_40px_-10px_rgba(236,72,153,0.3)]",
  dusk: "shadow-[0_0_40px_-10px_rgba(79,70,229,0.3)]",
};

export default function DownloadScreen({ 
  initialImageUrl, 
  publicId,
  quote,
  initialPresetId,
  onRestart 
}: DownloadScreenProps) {
  const [activePreset, setActivePreset] = useState<PresetId>(initialPresetId);
  const [activeQuote, setActiveQuote] = useState<string>(quote);
  const [editQuoteValue, setEditQuoteValue] = useState<string>(quote);
  
  const [currentImageUrl, setCurrentImageUrl] = useState<string | null>(initialImageUrl);
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [isDownloaded, setIsDownloaded] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [canShare, setCanShare] = useState(false);

  const urlCache = useRef(new Map<string, string>());
  useEffect(() => {
    if (initialImageUrl) {
      urlCache.current.set(`${initialPresetId}-${quote}`, initialImageUrl);
    }
  }, [initialImageUrl, initialPresetId, quote]);

  useEffect(() => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      setCanShare(true);
    }
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  };

  const applyChanges = (newPreset: PresetId, newQuote: string) => {
    const cacheKey = `${newPreset}-${newQuote}`;
    if (urlCache.current.has(cacheKey)) {
      setCurrentImageUrl(urlCache.current.get(cacheKey)!);
      return;
    }

    setIsImageLoading(true);
    
    const newUrl = buildFinalImageUrl({
      publicId,
      quote: newQuote,
      presetId: newPreset
    });
    
    const img = new Image();
    img.src = newUrl;
    img.onload = () => {
      urlCache.current.set(cacheKey, newUrl);
      setCurrentImageUrl(newUrl);
      setIsImageLoading(false);
    };
    img.onerror = () => {
      setCurrentImageUrl(newUrl);
      setIsImageLoading(false);
    };
  };

  const handlePresetSelect = (presetId: PresetId) => {
    if (presetId === activePreset) return;
    setActivePreset(presetId);
    applyChanges(presetId, activeQuote);
  };

  const handleApplyQuote = () => {
    const trimmed = editQuoteValue.trim();
    if (!trimmed || trimmed === activeQuote) {
      setEditQuoteValue(activeQuote);
      return;
    }
    setActiveQuote(trimmed);
    applyChanges(activePreset, trimmed);
  };

  const handleResetQuote = () => {
    setEditQuoteValue(quote);
    setActiveQuote(quote);
    applyChanges(activePreset, quote);
  };

  const handleDownload = async () => {
    if (!currentImageUrl) return;
    try {
      const res = await fetch(currentImageUrl);
      if (!res.ok) throw new Error("Network response was not ok");
      
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `creatique-${Date.now()}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setIsDownloaded(true);
      setTimeout(() => setIsDownloaded(false), 2500);
    } catch (err) {
      console.warn("Blob download failed, falling back to new tab", err);
      window.open(currentImageUrl, "_blank");
    }
  };

  const handleCopy = async () => {
    if (!currentImageUrl) return;
    try {
      const res = await fetch(currentImageUrl);
      const blob = await res.blob();
      
      try {
        await navigator.clipboard.write([
          new ClipboardItem({ [blob.type]: blob })
        ]);
        showToast("Image copied!");
      } catch (err) {
        await navigator.clipboard.writeText(currentImageUrl);
        showToast("Link copied!");
      }
    } catch (err) {
      console.warn("Copy failed", err);
      try {
        await navigator.clipboard.writeText(currentImageUrl);
        showToast("Link copied!");
      } catch (e) {
        showToast("Failed to copy");
      }
    }
  };

  const handleShare = async () => {
    if (!currentImageUrl) return;
    try {
      const res = await fetch(currentImageUrl);
      const blob = await res.blob();
      const file = new File([blob], `creatique-${Date.now()}.jpg`, { type: blob.type });
      
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: "Made with Creatique ✨",
        });
      } else {
        await navigator.share({
          title: "Made with Creatique ✨",
          url: currentImageUrl,
        });
      }
    } catch (err) {
      console.warn("Share failed with file, trying URL", err);
      try {
        await navigator.share({
          title: "Made with Creatique ✨",
          url: currentImageUrl,
        });
      } catch (e) {
        // silently ignore cancellation
      }
    }
  };

  const leftActionSlot = (
    <button 
      onClick={onRestart}
      className="flex items-center gap-1.5 text-neutral-400 hover:text-white transition-colors text-[14px] font-medium"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
      Start over
    </button>
  );

  const actionSlot = (
    <div className="w-full flex flex-col gap-3 relative pb-2 pt-4 bg-[#0A0A0A]">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-[#222] text-white text-[13px] px-4 py-2 rounded-full shadow-lg border border-[#333] z-50 whitespace-nowrap opacity-100 transition-opacity">
          {toastMsg}
        </div>
      )}

      {/* Filter Strip */}
      <div 
        className="w-full overflow-x-auto flex flex-nowrap gap-4 pb-2" 
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        <style dangerouslySetInnerHTML={{__html: `div::-webkit-scrollbar { display: none; }`}} />
        
        {(Object.keys(CLOUDINARY_PRESETS) as PresetId[]).map((pid) => {
          const isActive = pid === activePreset;
          const thumbUrl = buildThumbnailUrl({ publicId, presetId: pid });
          return (
            <button
              key={pid}
              onClick={() => handlePresetSelect(pid)}
              className="flex-shrink-0 flex flex-col items-center gap-2 group"
            >
              <div className={`w-16 h-16 rounded-[16px] overflow-hidden transition-all duration-300 ${
                isActive ? "ring-[3px] ring-white scale-105 shadow-lg" : "ring-1 ring-[#333] group-hover:ring-[#555]"
              }`}>
                <img src={thumbUrl} alt={pid} className="w-full h-full object-cover" />
              </div>
              <span className={`text-[12px] font-medium capitalize transition-colors ${isActive ? "text-white" : "text-neutral-500 group-hover:text-neutral-300"}`}>
                {pid}
              </span>
            </button>
          );
        })}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 w-full mt-2">
        <button 
          onClick={handleDownload}
          className="flex-[0.9] bg-[#1a1a1a] border border-[#2a2a2a] text-white px-3 py-[14px] rounded-xl text-[14px] font-medium active:scale-[0.98] transition-all hover:bg-[#222] flex items-center justify-center gap-1.5"
        >
          {isDownloaded ? (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-green-400"><polyline points="20 6 9 17 4 12"></polyline></svg>
              Saved
            </>
          ) : (
            "Download"
          )}
        </button>

        <button 
          onClick={handleCopy}
          className="flex-[0.8] bg-[#1a1a1a] border border-[#2a2a2a] text-white px-3 py-[14px] rounded-xl text-[14px] font-medium active:scale-[0.98] transition-all hover:bg-[#222] flex items-center justify-center"
        >
          Copy
        </button>

        {canShare && (
          <button 
            onClick={handleShare}
            className="flex-[1.4] bg-teal-600 text-white px-4 py-[14px] rounded-xl text-[15px] font-semibold active:scale-[0.98] transition-all hover:bg-teal-500 shadow-lg shadow-teal-500/20 flex items-center justify-center"
          >
            Share
          </button>
        )}
      </div>
    </div>
  );

  return (
    <ScreenFrame
      title="Here's your moment."
      leftActionSlot={leftActionSlot}
      actionSlot={actionSlot}
    >
      <div className="w-full max-w-[320px] flex flex-col items-center flex-1 min-h-0">
        <div className="w-full flex-1 overflow-y-auto pb-4" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          <style dangerouslySetInnerHTML={{__html: `div::-webkit-scrollbar { display: none; }`}} />
          
          {currentImageUrl && (
            <div className={`w-full rounded-[24px] overflow-hidden bg-[#141414] border border-[#1f1f1f] relative transition-shadow duration-700 ${PRESET_GLOWS[activePreset]}`}>
              {isImageLoading && (
                <div className="absolute inset-0 z-10 bg-[#141414]/60 flex items-center justify-center backdrop-blur-sm transition-all duration-300">
                  <div className="w-8 h-8 border-[3px] border-[#333333] border-t-neutral-300 rounded-full animate-spin" />
                </div>
              )}
              <img 
                src={currentImageUrl} 
                alt="Final styled vibe" 
                className={`w-full aspect-[4/5] object-cover transition-opacity duration-500 ${isImageLoading ? "opacity-50" : "opacity-100"}`}
                style={{ WebkitTouchCallout: "default" }}
              />
            </div>
          )}

          {/* Quote Editor */}
          <div className="w-full flex flex-col gap-2 mt-6 bg-[#141414] rounded-[20px] p-4 border border-[#1f1f1f] shadow-lg">
            <textarea
              value={editQuoteValue}
              onChange={(e) => setEditQuoteValue(e.target.value)}
              onBlur={handleApplyQuote}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleApplyQuote();
                }
              }}
              maxLength={80}
              rows={2}
              className="w-full bg-transparent text-[15px] text-white italic placeholder-neutral-600 focus:outline-none resize-none px-1"
              placeholder="Type your quote here..."
            />
            <div className="flex items-center justify-between mt-1 border-t border-[#222] pt-3">
              {activeQuote !== quote ? (
                <button 
                  onClick={handleResetQuote}
                  className="text-[13px] font-medium text-teal-500 hover:text-teal-400 transition-colors flex items-center gap-1.5"
                >
                  ✨ Revert to AI
                </button>
              ) : (
                <div /> // Spacer
              )}
              
              <button
                onClick={handleApplyQuote}
                disabled={editQuoteValue === activeQuote || !editQuoteValue.trim()}
                className="bg-teal-600/20 text-teal-500 border border-teal-500/30 px-5 py-2 rounded-xl text-[13px] font-semibold disabled:opacity-30 disabled:bg-transparent disabled:text-neutral-500 disabled:border-[#222] transition-all active:scale-[0.98]"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      </div>
    </ScreenFrame>
  );
}
