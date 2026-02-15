import { useState, useCallback, useRef } from 'react';
import { AudioEngine } from '@/engine/AudioEngine';
import { Preset } from '@/engine/presets';

export function useAudioEngine() {
  const [audioEngine] = useState(() => new AudioEngine());
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const processAudio = useCallback(
    async (file: File, presetId: string) => {
      // Cancel any ongoing processing
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      abortControllerRef.current = new AbortController();
      setIsProcessing(true);
      setError(null);

      try {
        const arrayBuffer = await file.arrayBuffer();
        
        if (abortControllerRef.current.signal.aborted) {
          return;
        }

        const audioBuffer = await audioEngine.audioContext.decodeAudioData(arrayBuffer);
        
        if (abortControllerRef.current.signal.aborted) {
          return;
        }

        const preset = audioEngine.getPreset(presetId);
        await audioEngine.process(audioBuffer, preset);
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
        setError(err instanceof Error ? err.message : 'Audio processing failed');
        console.error('Audio processing error:', err);
      } finally {
        setIsProcessing(false);
        abortControllerRef.current = null;
      }
    },
    [audioEngine]
  );

  const cancelProcessing = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsProcessing(false);
      setError(null);
    }
  }, []);

  return {
    audioEngine,
    processAudio,
    isProcessing,
    error,
    cancelProcessing,
  };
}
