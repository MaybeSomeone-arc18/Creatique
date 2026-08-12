// components/ScreenFrame.tsx
import { ReactNode } from "react";

interface ScreenFrameProps {
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  actionSlot?: ReactNode;
  leftActionSlot?: ReactNode;
}

export default function ScreenFrame({ title, subtitle, children, actionSlot, leftActionSlot }: ScreenFrameProps) {
  return (
    <div className="w-full flex flex-col h-full min-h-[500px]">
      {leftActionSlot && (
        <div className="mb-4">
          {leftActionSlot}
        </div>
      )}
      
      <div className="text-left mb-6 shrink-0">
        <h1 className="text-[28px] leading-tight font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="text-[15px] text-neutral-400 mt-2">{subtitle}</p>}
      </div>

      <div className="flex-1 flex flex-col items-center justify-center relative w-full mb-8">
        {children}
      </div>

      {actionSlot && (
        <div className="w-full flex flex-col items-center gap-4 mt-auto shrink-0">
          {actionSlot}
        </div>
      )}
    </div>
  );
}
