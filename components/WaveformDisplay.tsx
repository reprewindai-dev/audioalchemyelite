'use client';

import { useEffect, useRef } from 'react';
import { useAudioEngine } from '@/hooks/useAudioEngine';

export default function WaveformDisplay() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { audioEngine } = useAudioEngine();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !audioEngine.audioBuffer) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const buffer = audioEngine.audioBuffer;
    const channelData = buffer.getChannelData(0);
    const step = Math.ceil(channelData.length / width);
    const amp = height / 2;

    ctx.fillStyle = '#0A0A0A';
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 1;
    ctx.beginPath();

    for (let i = 0; i < width; i++) {
      const min = Math.min(...channelData.slice(i * step, (i + 1) * step));
      const max = Math.max(...channelData.slice(i * step, (i + 1) * step));
      const y = amp + (min + max) * amp;
      ctx.lineTo(i, y);
    }

    ctx.stroke();
  }, [audioEngine.audioBuffer]);

  return (
    <div>
      <canvas
        ref={canvasRef}
        width={800}
        height={200}
        className="w-full h-auto"
      />
    </div>
  );
}
