'use client';

import { useAudioEngine } from '@/hooks/useAudioEngine';

export default function ProcessingControls() {
  const { audioEngine } = useAudioEngine();

  if (!audioEngine.isLoaded) {
    return (
      <div className="text-center py-12 text-elite-border">
        <p className="text-sm font-light">Load an audio file to begin processing</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-light text-white">Processing Chain</h2>
      
      {/* Processing stages will be displayed here */}
      <div className="space-y-4">
        <div className="text-sm text-elite-border">
          <div className="flex justify-between mb-2">
            <span>Loudness</span>
            <span className="text-elite-gold">
              {audioEngine.loudness?.toFixed(1)} LUFS
            </span>
          </div>
          <div className="h-1 bg-elite-elevated rounded-full overflow-hidden">
            <div
              className="h-full bg-elite-gold transition-all duration-500"
              style={{ width: `${Math.min(100, (audioEngine.loudness || 0) / -14 * 100)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
