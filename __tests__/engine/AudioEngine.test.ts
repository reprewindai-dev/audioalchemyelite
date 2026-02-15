import { AudioEngine } from '@/engine/AudioEngine';
import { PRESETS } from '@/engine/presets';

describe('AudioEngine', () => {
  let engine: AudioEngine;

  beforeEach(() => {
    engine = new AudioEngine();
  });

  describe('getPreset', () => {
    it('should return preset by id', () => {
      const preset = engine.getPreset('studio-master');
      expect(preset).toBeDefined();
      expect(preset.id).toBe('studio-master');
      expect(preset.name).toBe('Studio Master');
    });

    it('should throw error for invalid preset id', () => {
      expect(() => engine.getPreset('invalid-preset')).toThrow('Preset not found');
    });
  });

  describe('process', () => {
    it('should process audio buffer with preset', async () => {
      const buffer = new AudioBuffer({
        numberOfChannels: 2,
        length: 44100,
        sampleRate: 44100,
      });

      const preset = PRESETS[0];
      await engine.process(buffer, preset);

      expect(engine.processedBuffer).toBeDefined();
      expect(engine.isLoaded).toBe(true);
      expect(engine.loudness).not.toBeNull();
    });

    it('should throw error for empty buffer', async () => {
      const buffer = new AudioBuffer({
        numberOfChannels: 2,
        length: 0,
        sampleRate: 44100,
      });

      await expect(engine.process(buffer, PRESETS[0])).rejects.toThrow();
    });

    it('should throw error for invalid sample rate', async () => {
      const buffer = new AudioBuffer({
        numberOfChannels: 2,
        length: 44100,
        sampleRate: 5000, // Invalid
      });

      await expect(engine.process(buffer, PRESETS[0])).rejects.toThrow('Invalid sample rate');
    });
  });

  describe('exportAudio', () => {
    it('should throw error if no processed buffer', () => {
      expect(() => engine.exportAudio()).toThrow('No processed audio available');
    });

    it('should export audio when buffer exists', async () => {
      const buffer = new AudioBuffer({
        numberOfChannels: 2,
        length: 44100,
        sampleRate: 44100,
      });

      await engine.process(buffer, PRESETS[0]);
      
      // Mock DOM methods
      const createElementSpy = jest.spyOn(document, 'createElement');
      const appendChildSpy = jest.spyOn(document.body, 'appendChild');
      const removeChildSpy = jest.spyOn(document.body, 'removeChild');

      engine.exportAudio();

      expect(createElementSpy).toHaveBeenCalledWith('a');
      expect(appendChildSpy).toHaveBeenCalled();
      expect(removeChildSpy).toHaveBeenCalled();
    });
  });
});
