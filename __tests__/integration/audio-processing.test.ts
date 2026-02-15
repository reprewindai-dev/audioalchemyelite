import { AudioEngine } from '@/engine/AudioEngine';
import { PRESETS } from '@/engine/presets';

describe('Audio Processing Integration', () => {
  let engine: AudioEngine;

  beforeEach(() => {
    engine = new AudioEngine();
  });

  it('should process audio through complete chain', async () => {
    const buffer = new AudioBuffer({
      numberOfChannels: 2,
      length: 44100 * 2, // 2 seconds
      sampleRate: 44100,
    });

    // Fill with test signal
    const leftChannel = buffer.getChannelData(0);
    const rightChannel = buffer.getChannelData(1);
    for (let i = 0; i < buffer.length; i++) {
      const t = i / buffer.sampleRate;
      leftChannel[i] = Math.sin(2 * Math.PI * 440 * t) * 0.5;
      rightChannel[i] = Math.sin(2 * Math.PI * 440 * t) * 0.5;
    }

    const preset = PRESETS.find(p => p.id === 'studio-master')!;
    await engine.process(buffer, preset);

    expect(engine.processedBuffer).toBeDefined();
    expect(engine.processedBuffer!.sampleRate).toBe(44100);
    expect(engine.processedBuffer!.numberOfChannels).toBe(2);
    expect(engine.loudness).not.toBeNull();
    expect(engine.isLoaded).toBe(true);
  });

  it('should handle all presets', async () => {
    const buffer = new AudioBuffer({
      numberOfChannels: 2,
      length: 44100,
      sampleRate: 44100,
    });

    for (const preset of PRESETS) {
      await engine.process(buffer, preset);
      expect(engine.processedBuffer).toBeDefined();
      expect(engine.isLoaded).toBe(true);
    }
  });

  it('should maintain audio quality through processing', async () => {
    const buffer = new AudioBuffer({
      numberOfChannels: 2,
      length: 44100,
      sampleRate: 44100,
    });

    const originalData = buffer.getChannelData(0);
    const originalPeak = Math.max(...Array.from(originalData).map(Math.abs));

    await engine.process(buffer, PRESETS[0]);

    const processedData = engine.processedBuffer!.getChannelData(0);
    const processedPeak = Math.max(...Array.from(processedData).map(Math.abs));

    // Processed audio should not be completely silent
    expect(processedPeak).toBeGreaterThan(0);
  });
});
