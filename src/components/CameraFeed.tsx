import { useState, useEffect } from 'react';
import { Camera, Activity } from 'lucide-react';

interface CameraFeedProps {
  isActive: boolean;
  detectedItems: string[];
}

export function CameraFeed({ isActive, detectedItems }: CameraFeedProps) {
  const [scanlines, setScanlines] = useState(0);

  useEffect(() => {
    if (isActive) {
      const interval = setInterval(() => {
        setScanlines(prev => (prev + 1) % 100);
      }, 50);
      return () => clearInterval(interval);
    }
  }, [isActive]);

  return (
    <div className="relative bg-slate-900 rounded-lg overflow-hidden aspect-video border-2 border-slate-700">
      <div className="absolute inset-0 flex items-center justify-center">
        <Camera className="w-20 h-20 text-slate-700" />
      </div>

      {isActive && (
        <>
          <div
            className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent opacity-70 transition-all duration-100"
            style={{ top: `${scanlines}%` }}
          />

          <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/50 px-3 py-2 rounded-lg backdrop-blur-sm">
            <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span className="text-emerald-400 text-sm font-mono">VISION ACTIVE</span>
          </div>

          <div className="absolute top-4 right-4 space-y-1">
            {detectedItems.slice(-3).map((item, idx) => (
              <div
                key={idx}
                className="bg-emerald-500/20 border border-emerald-400/50 px-3 py-1 rounded text-emerald-300 text-xs font-mono backdrop-blur-sm"
              >
                {item}
              </div>
            ))}
          </div>

          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 border-2 border-emerald-400/50 rounded-lg">
            <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-emerald-400" />
            <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-emerald-400" />
            <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-emerald-400" />
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-emerald-400" />
          </div>
        </>
      )}

      <div className="absolute bottom-4 left-4 text-emerald-400 text-xs font-mono">
        OVERHEAD CAM 01
      </div>
    </div>
  );
}
