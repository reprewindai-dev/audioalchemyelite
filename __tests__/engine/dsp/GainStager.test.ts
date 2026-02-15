import { GainStager } from '@/engine/dsp/GainStager';

describe('GainStager', () => {
  describe('normalize', () => {
    it('should normalize buffer to target level', () => {
      const buffer = new AudioBuffer({
        numberOfChannels: 2,
        length: 44100,
        sampleRate: 44100,
      });

      // Fill with high amplitude signal
      const channelData = buffer.getChannelData(0);
      for (let i = 0; i < channelData.length; i++) {
        channelData[i] = 0.8; // High amplitude
      }

      const normalized = GainStager.normalize(buffer);

      // Check that peak is approximately at target level
      const normalizedData = normalized.getChannelData(0);
      let peak = 0;
      for (let i = 0; i < normalizedData.length; i++) {
        peak = Math.max(peak, Math.abs(normalizedData[i]));
      }

      const peakDb = 20 * Math.log10(peak);
      expect(peakDb).toBeCloseTo(-18, 1);
    });

    it('should return original buffer if peak is zero', () => {
      const buffer = new AudioBuffer({
        numberOfChannels: 2,
        length: 44100,
        sampleRate: 44100,
      });

      const normalized = GainStager.normalize(buffer);
      expect(normalized).toBe(buffer);
    });
  });

  describe('checkHeadroom', () => {
    it('should return true if headroom is maintained', () => {
      const buffer = new AudioBuffer({
        numberOfChannels: 2,
        length: 44100,
        sampleRate: 44100,
      });

      const channelData = buffer.getChannelData(0);
      for (let i = 0; i < channelData.length; i++) {
        channelData[i] = 0.1; // Low amplitude, well below -3dB
      }

      expect(GainStager.checkHeadroom(buffer)).toBe(true);
    });

    it('should return false if headroom is exceeded', () => {
      const buffer = new AudioBuffer({
        numberOfChannels: 2,
        length: 44100,
        sampleRate: 44100,
      });

      const channelData = buffer.getChannelData(0);
      for (let i = 0; i < channelData.length; i++) {
        channelData[i] = 0.9; // High amplitude, exceeds -3dB
      }

      expect(GainStager.checkHeadroom(buffer)).toBe(false);
    });
  });
});
