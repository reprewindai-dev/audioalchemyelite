import { AudioEngine } from '@/engine/AudioEngine';
import { PRESETS } from '@/engine/presets';
import { AudioAnalyzer } from '@/engine/utils/AudioAnalyzer';

describe('Preset Distinctiveness & Quality Tests', () => {
  let engine: AudioEngine;
  let testBuffer: AudioBuffer;

  beforeAll(() => {
    engine = new AudioEngine();
    
    // Create comprehensive test signal with full frequency range
    const sampleRate = 44100;
    const duration = 5; // 5 seconds
    const length = sampleRate * duration;
    
    testBuffer = new AudioBuffer({
      numberOfChannels: 2,
      length,
      sampleRate,
    });

    const leftChannel = testBuffer.getChannelData(0);
    const rightChannel = testBuffer.getChannelData(1);

    // Generate complex test signal:
    // - Low frequencies (bass)
    // - Mid frequencies (vocals)
    // - High frequencies (cymbals)
    // - Dynamic range variation
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      
      // Bass (60Hz)
      const bass = Math.sin(2 * Math.PI * 60 * t) * 0.3;
      
      // Mid (440Hz - A4)
      const mid = Math.sin(2 * Math.PI * 440 * t) * 0.4;
      
      // High (5000Hz)
      const high = Math.sin(2 * Math.PI * 5000 * t) * 0.2;
      
      // Add dynamics (varying amplitude)
      const dynamics = 0.5 + 0.5 * Math.sin(2 * Math.PI * 0.5 * t);
      
      const sample = (bass + mid + high) * dynamics;
      
      leftChannel[i] = sample;
      rightChannel[i] = sample * 0.9; // Slight stereo difference
    }
  });

  describe('Each Preset Produces Distinct Results', () => {
    const processedResults: Map<string, AudioBuffer> = new Map();

    beforeAll(async () => {
      // Process test signal with each preset
      for (const preset of PRESETS) {
        await engine.process(testBuffer, preset);
        if (engine.processedBuffer) {
          processedResults.set(preset.id, engine.processedBuffer);
        }
      }
    });

    it('should produce different RMS levels across presets', () => {
      const rmsValues = new Map<string, number>();
      
      processedResults.forEach((buffer, presetId) => {
        rmsValues.set(presetId, AudioAnalyzer.calculateRMS(buffer));
      });

      const rmsArray = Array.from(rmsValues.values());
      const uniqueRMS = new Set(rmsArray.map(v => Math.round(v * 1000) / 1000)); // Round to 3 decimals

      // At least 4 presets should have different RMS levels
      expect(uniqueRMS.size).toBeGreaterThanOrEqual(4);
    });

    it('should produce different dynamic ranges across presets', () => {
      const drValues = new Map<string, number>();
      
      processedResults.forEach((buffer, presetId) => {
        drValues.set(presetId, AudioAnalyzer.calculateDynamicRange(buffer));
      });

      const drArray = Array.from(drValues.values());
      const uniqueDR = new Set(drArray.map(v => Math.round(v * 10) / 10)); // Round to 1 decimal

      // At least 3 presets should have different dynamic ranges
      expect(uniqueDR.size).toBeGreaterThanOrEqual(3);
    });

    it('should produce different stereo widths across presets', () => {
      const widthValues = new Map<string, number>();
      
      processedResults.forEach((buffer, presetId) => {
        widthValues.set(presetId, AudioAnalyzer.calculateStereoWidth(buffer));
      });

      const widthArray = Array.from(widthValues.values());
      const uniqueWidth = new Set(widthArray.map(v => Math.round(v * 100) / 100)); // Round to 2 decimals

      // At least 3 presets should have different stereo widths
      expect(uniqueWidth.size).toBeGreaterThanOrEqual(3);
    });

    it('should produce different harmonic content across presets', () => {
      const harmonicValues = new Map<string, number>();
      
      processedResults.forEach((buffer, presetId) => {
        harmonicValues.set(presetId, AudioAnalyzer.detectHarmonicContent(buffer));
      });

      const harmonicArray = Array.from(harmonicValues.values());
      const uniqueHarmonics = new Set(harmonicArray.map(v => Math.round(v * 1000) / 1000)); // Round to 3 decimals

      // At least 3 presets should have different harmonic content
      expect(uniqueHarmonics.size).toBeGreaterThanOrEqual(3);
    });

    it('should produce measurably different frequency responses', () => {
      const spectrumDifferences: number[] = [];
      
      const presetIds = Array.from(processedResults.keys());
      
      for (let i = 0; i < presetIds.length; i++) {
        for (let j = i + 1; j < presetIds.length; j++) {
          const buffer1 = processedResults.get(presetIds[i])!;
          const buffer2 = processedResults.get(presetIds[j])!;
          
          const spectrum1 = AudioAnalyzer.analyzeFrequencySpectrum(buffer1);
          const spectrum2 = AudioAnalyzer.analyzeFrequencySpectrum(buffer2);
          
          let difference = 0;
          for (let k = 0; k < spectrum1.length; k++) {
            difference += Math.abs(spectrum1[k] - spectrum2[k]);
          }
          difference /= spectrum1.length;
          
          spectrumDifferences.push(difference);
        }
      }

      // Average difference should be significant (at least 0.01)
      const avgDifference = spectrumDifferences.reduce((a, b) => a + b, 0) / spectrumDifferences.length;
      expect(avgDifference).toBeGreaterThan(0.01);
    });
  });

  describe('Preset Quality Verification', () => {
    PRESETS.forEach((preset) => {
      it(`should maintain audio quality for ${preset.name}`, async () => {
        await engine.process(testBuffer, preset);
        
        expect(engine.processedBuffer).toBeDefined();
        
        const qualityCheck = AudioAnalyzer.verifyQuality(testBuffer, engine.processedBuffer!);
        
        expect(qualityCheck.passed).toBe(true);
        if (qualityCheck.issues.length > 0) {
          console.warn(`${preset.name} quality issues:`, qualityCheck.issues);
        }
      });

      it(`should not clip audio for ${preset.name}`, async () => {
        await engine.process(testBuffer, preset);
        
        expect(engine.processedBuffer).toBeDefined();
        
        const peak = AudioAnalyzer.calculatePeak(engine.processedBuffer!);
        expect(peak).toBeLessThan(0.99); // Should not clip
      });

      it(`should maintain reasonable dynamic range for ${preset.name}`, async () => {
        await engine.process(testBuffer, preset);
        
        expect(engine.processedBuffer).toBeDefined();
        
        const dynamicRange = AudioAnalyzer.calculateDynamicRange(engine.processedBuffer!);
        expect(dynamicRange).toBeGreaterThan(3); // At least 3dB dynamic range
      });
    });
  });

  describe('Preset Comparison - Noticeable Differences', () => {
    it('should show significant difference between Studio Master and Vintage Warmth', async () => {
      await engine.process(testBuffer, PRESETS.find(p => p.id === 'studio-master')!);
      const studioMaster = engine.processedBuffer!;

      await engine.process(testBuffer, PRESETS.find(p => p.id === 'vintage-warmth')!);
      const vintageWarmth = engine.processedBuffer!;

      const comparison = AudioAnalyzer.compareBuffers(studioMaster, vintageWarmth);
      
      // Should have noticeable differences
      expect(comparison.rmsDifference).toBeGreaterThan(0.5); // At least 0.5dB RMS difference
      expect(comparison.harmonicDifference).toBeGreaterThan(0.05); // Harmonic content should differ
    });

    it('should show significant difference between Modern Punch and Transparent Clarity', async () => {
      await engine.process(testBuffer, PRESETS.find(p => p.id === 'modern-punch')!);
      const modernPunch = engine.processedBuffer!;

      await engine.process(testBuffer, PRESETS.find(p => p.id === 'transparent-clarity')!);
      const transparentClarity = engine.processedBuffer!;

      const comparison = AudioAnalyzer.compareBuffers(modernPunch, transparentClarity);
      
      // Modern Punch should be more compressed
      const modernDR = AudioAnalyzer.calculateDynamicRange(modernPunch);
      const transparentDR = AudioAnalyzer.calculateDynamicRange(transparentClarity);
      
      expect(modernDR).toBeLessThan(transparentDR); // Modern Punch should have less dynamic range
      expect(comparison.dynamicRangeDifference).toBeGreaterThan(2); // At least 2dB difference
    });

    it('should show significant difference between Cinematic Width and others (stereo)', async () => {
      await engine.process(testBuffer, PRESETS.find(p => p.id === 'cinematic-width')!);
      const cinematicWidth = engine.processedBuffer!;

      await engine.process(testBuffer, PRESETS.find(p => p.id === 'studio-master')!);
      const studioMaster = engine.processedBuffer!;

      const cinematicWidthValue = AudioAnalyzer.calculateStereoWidth(cinematicWidth);
      const studioMasterWidth = AudioAnalyzer.calculateStereoWidth(studioMaster);
      
      // Cinematic Width should have wider stereo field
      expect(Math.abs(cinematicWidthValue - studioMasterWidth)).toBeGreaterThan(0.1);
    });
  });

  describe('All Presets Process Successfully', () => {
    PRESETS.forEach((preset) => {
      it(`should process audio with ${preset.name} without errors`, async () => {
        await expect(engine.process(testBuffer, preset)).resolves.not.toThrow();
        expect(engine.processedBuffer).toBeDefined();
        expect(engine.isLoaded).toBe(true);
      });
    });
  });
});
