// components/UploadScreen.tsx
"use client";

import { useRef, useState } from "react";
import { uploadToCloudinary } from "@/lib/cloudinary-upload";
import ScreenFrame from "./ScreenFrame";

interface UploadScreenProps {
  onUploaded: (result: { publicId: string; secureUrl: string }) => void;
}

export default function UploadScreen({ onUploaded }: UploadScreenProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setError(null);

    try {
      const result = await uploadToCloudinary(file);
      onUploaded({ publicId: result.public_id, secureUrl: result.secure_url });
    } catch (err: any) {
      console.error("Upload error:", err);
      setError("Lost the connection. Let's pull that memory back.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const actionSlot = (
    <button
      onClick={() => !isUploading && fileInputRef.current?.click()}
      disabled={isUploading}
      className="w-full bg-white text-[#0A0A0A] px-6 py-[14px] rounded-full text-[15px] font-medium active:scale-[0.98] transition-transform disabled:opacity-50 disabled:active:scale-100"
    >
      {isUploading ? "Uploading..." : "Select image"}
    </button>
  );

  return (
    <ScreenFrame
      title="Start a moment."
      subtitle="Choose a photo to anchor the mood."
      actionSlot={actionSlot}
    >
      <input
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        ref={fileInputRef}
        onChange={handleFileChange}
      />

      <div
        className="w-full max-w-[320px] aspect-square rounded-[24px] bg-[#141414] border border-[#1f1f1f] flex flex-col items-center justify-center cursor-pointer hover:bg-[#1a1a1a] transition-colors active:scale-[0.98]"
        onClick={() => !isUploading && fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
      >
        {isUploading ? (
          <div className="flex flex-col items-center justify-center gap-4">
            <div className="w-5 h-5 border-2 border-neutral-700 border-t-white rounded-full animate-spin" />
            <span className="text-neutral-400 text-sm">Uploading...</span>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#1c1c1c] flex items-center justify-center mb-1">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-neutral-400">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>
            <span className="text-neutral-400 text-[15px] font-medium">Tap to upload</span>
          </div>
        )}
      </div>

      {error && <p className="text-[#e2a8a8] text-sm mt-6 text-center absolute -bottom-8">{error}</p>}
    </ScreenFrame>
  );
}
