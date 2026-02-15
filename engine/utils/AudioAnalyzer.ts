/**
 * Audio analysis utilities for measuring preset differences
 * Ensures presets are audibly distinct while maintaining quality
 */
export class AudioAnalyzer {
  /**
   * Calculate RMS (Root Mean Square) level
   */
  static calculateRMS(buffer: AudioBuffer): number {
    const numberOfChannels = buffer.numberOfChannels;
    const length = buffer.length;
    let sumSquared = 0;
    let sampleCount = 0;

    for (let channel = 0; channel < numberOfChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < length; i++) {
        sumSquared += channelData[i] * channelData[i];
        sampleCount++;
      }
    }

    const meanSquared = sumSquared / sampleCount;
    return Math.sqrt(meanSquared);
  }

  /**
   * Calculate peak level
   */
  static calculatePeak(buffer: AudioBuffer): number {
    let peak = 0;
    const numberOfChannels = buffer.numberOfChannels;
    const length = buffer.length;

    for (let channel = 0; channel < numberOfChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < length; i++) {
        peak = Math.max(peak, Math.abs(channelData[i]));
      }
    }

    return peak;
  }

  /**
   * Calculate crest factor (peak to RMS ratio)
   */
  static calculateCrestFactor(buffer: AudioBuffer): number {
    const peak = this.calculatePeak(buffer);
    const rms = this.calculateRMS(buffer);
    if (rms === 0) return 0;
    return peak / rms;
  }

  /**
   * Analyze frequency spectrum
   */
  static analyzeFrequencySpectrum(buffer: AudioBuffer, bins: number = 1024): Float32Array {
    const sampleRate = buffer.sampleRate;
    const length = buffer.length;
    const fftSize = Math.min(bins * 2, length);
    
    // Simplified FFT - in production use proper FFT library
    const spectrum = new Float32Array(bins);
    const channelData = buffer.getChannelData(0); // Use first channel for analysis

    for (let bin = 0; bin < bins; bin++) {
      const freq = (bin * sampleRate) / fftSize;
      let magnitude = 0;

      // Simple frequency analysis
      for (let i = 0; i < length; i++) {
        const t = i / sampleRate;
        magnitude += Math.abs(channelData[i] * Math.sin(2 * Math.PI * freq * t));
      }

      spectrum[bin] = magnitude / length;
    }

    return spectrum;
  }

  /**
   * Calculate dynamic range (difference between peak and RMS in dB)
   */
  static calculateDynamicRange(buffer: AudioBuffer): number {
    const peak = this.calculatePeak(buffer);
    const rms = this.calculateRMS(buffer);
    
    if (peak === 0 || rms === 0) return 0;
    
    const peakDb = 20 * Math.log10(peak);
    const rmsDb = 20 * Math.log10(rms);
    
    return peakDb - rmsDb;
  }

  /**
   * Calculate stereo width (correlation between L and R channels)
   */
  static calculateStereoWidth(buffer: AudioBuffer): number {
    if (buffer.numberOfChannels < 2) return 0;

    const leftChannel = buffer.getChannelData(0);
    const rightChannel = buffer.getChannelData(1);
    const length = buffer.length;

    let sumProduct = 0;
    let sumLeftSquared = 0;
    let sumRightSquared = 0;

    for (let i = 0; i < length; i++) {
      sumProduct += leftChannel[i] * rightChannel[i];
      sumLeftSquared += leftChannel[i] * leftChannel[i];
      sumRightSquared += rightChannel[i] * rightChannel[i];
    }

    const denominator = Math.sqrt(sumLeftSquared * sumRightSquared);
    if (denominator === 0) return 0;

    return sumProduct / denominator; // Correlation coefficient (-1 to 1)
  }

  /**
   * Detect harmonic content (THD approximation)
   */
  static detectHarmonicContent(buffer: AudioBuffer): number {
    const rms = this.calculateRMS(buffer);
    if (rms === 0) return 0;

    // Analyze for harmonic distortion
    const channelData = buffer.getChannelData(0);
    const length = buffer.length;
    let harmonicEnergy = 0;

    // Look for non-linearities (simplified)
    for (let i = 1; i < length - 1; i++) {
      const sample = channelData[i];
      const expected = (channelData[i - 1] + channelData[i + 1]) / 2;
      const distortion = Math.abs(sample - expected);
      harmonicEnergy += distortion * distortion;
    }

    return Math.sqrt(harmonicEnergy / length) / rms;
  }

  /**
   * Compare two buffers and return difference metrics
   */
  static compareBuffers(original: AudioBuffer, processed: AudioBuffer): {
    rmsDifference: number;
    peakDifference: number;
    dynamicRangeDifference: number;
    stereoWidthDifference: number;
    harmonicDifference: number;
    frequencyDifference: number;
  } {
    const originalRMS = this.calculateRMS(original);
    const processedRMS = this.calculateRMS(processed);
    const rmsDifference = Math.abs(20 * Math.log10(processedRMS / originalRMS));

    const originalPeak = this.calculatePeak(original);
    const processedPeak = this.calculatePeak(processed);
    const peakDifference = Math.abs(20 * Math.log10(processedPeak / originalPeak));

    const originalDR = this.calculateDynamicRange(original);
    const processedDR = this.calculateDynamicRange(processed);
    const dynamicRangeDifference = Math.abs(processedDR - originalDR);

    const originalWidth = this.calculateStereoWidth(original);
    const processedWidth = this.calculateStereoWidth(processed);
    const stereoWidthDifference = Math.abs(processedWidth - originalWidth);

    const originalHarmonics = this.detectHarmonicContent(original);
    const processedHarmonics = this.detectHarmonicContent(processed);
    const harmonicDifference = Math.abs(processedHarmonics - originalHarmonics);

    const originalSpectrum = this.analyzeFrequencySpectrum(original);
    const processedSpectrum = this.analyzeFrequencySpectrum(processed);
    let frequencyDifference = 0;
    for (let i = 0; i < originalSpectrum.length; i++) {
      frequencyDifference += Math.abs(processedSpectrum[i] - originalSpectrum[i]);
    }
    frequencyDifference /= originalSpectrum.length;

    return {
      rmsDifference,
      peakDifference,
      dynamicRangeDifference,
      stereoWidthDifference,
      harmonicDifference,
      frequencyDifference,
    };
  }

  /**
   * Verify audio quality (no degradation)
   */
  static verifyQuality(original: AudioBuffer, processed: AudioBuffer): {
    passed: boolean;
    issues: string[];
  } {
    const issues: string[] = [];
    
    // Check for clipping
    const peak = this.calculatePeak(processed);
    if (peak > 0.99) {
      issues.push('Clipping detected: peak exceeds 0.99');
    }

    // Check for silence
    const rms = this.calculateRMS(processed);
    if (rms < 0.001) {
      issues.push('Audio is too quiet: RMS below 0.001');
    }

    // Check dynamic range (should not be completely flattened)
    const dynamicRange = this.calculateDynamicRange(processed);
    if (dynamicRange < 3) {
      issues.push(`Dynamic range too compressed: ${dynamicRange.toFixed(2)}dB`);
    }

    // Check for excessive distortion
    const harmonics = this.detectHarmonicContent(processed);
    if (harmonics > 0.5) {
      issues.push(`Excessive harmonic distortion: ${harmonics.toFixed(3)}`);
    }

    return {
      passed: issues.length === 0,
      issues,
    };
  }
}
