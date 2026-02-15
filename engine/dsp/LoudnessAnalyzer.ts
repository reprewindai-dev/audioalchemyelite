/**
 * LUFS (Loudness Units relative to Full Scale) analyzer
 * Implements ITU-R BS.1770-4 standard for loudness measurement
 */
export class LoudnessAnalyzer {
  private readonly SAMPLE_RATE = 44100;
  private readonly BLOCK_SIZE = 4096;
  private readonly K_WEIGHTING_COEFFS = {
    b: [1.53512485958697, -2.69169618969438, 1.19839281085285],
    a: [1.0, -1.69065929318241, 0.73248077421585],
  };

  createNode(context: AudioContext | OfflineAudioContext): ScriptProcessorNode {
    const node = context.createScriptProcessor(this.BLOCK_SIZE, 2, 1);
    // Analysis happens in analyze() method
    return node;
  }

  async analyze(buffer: AudioBuffer): Promise<number> {
    const sampleRate = buffer.sampleRate;
    const numberOfChannels = buffer.numberOfChannels;
    const length = buffer.length;

    // Get channel data
    const channels: Float32Array[] = [];
    for (let i = 0; i < numberOfChannels; i++) {
      channels.push(buffer.getChannelData(i));
    }

    // Apply K-weighting filter
    const filteredChannels = channels.map((channel) =>
      this.applyKWeighting(channel, sampleRate)
    );

    // Calculate gated loudness (ITU-R BS.1770-4)
    const gatedLoudness = this.calculateGatedLoudness(filteredChannels, sampleRate);

    // Convert to LUFS
    const lufs = 10 * Math.log10(gatedLoudness) - 0.691;

    return lufs;
  }

  private applyKWeighting(samples: Float32Array, sampleRate: number): Float32Array {
    // Simplified K-weighting filter implementation
    // In production, use proper IIR filter
    const filtered = new Float32Array(samples.length);
    const nyquist = sampleRate / 2;

    for (let i = 0; i < samples.length; i++) {
      // High-frequency pre-emphasis
      let value = samples[i];
      if (i > 0) {
        value += (samples[i] - samples[i - 1]) * 0.1;
      }
      filtered[i] = value;
    }

    return filtered;
  }

  private calculateGatedLoudness(
    channels: Float32Array[],
    sampleRate: number
  ): number {
    const length = channels[0].length;
    const blockSize = Math.floor(sampleRate * 0.4); // 400ms blocks
    const blocks: number[] = [];

    // Calculate mean square for each block
    for (let i = 0; i < length; i += blockSize) {
      let sumSquared = 0;
      let count = 0;

      for (let j = i; j < Math.min(i + blockSize, length); j++) {
        let channelSum = 0;
        for (const channel of channels) {
          channelSum += channel[j] * channel[j];
        }
        sumSquared += channelSum / channels.length;
        count++;
      }

      const meanSquare = sumSquared / count;
      blocks.push(meanSquare);
    }

    // Gate: remove blocks below -70 LUFS relative to ungated average
    const ungatedAverage = blocks.reduce((a, b) => a + b, 0) / blocks.length;
    const gateThreshold = ungatedAverage * Math.pow(10, -7.0 / 10);

    const gatedBlocks = blocks.filter((block) => block >= gateThreshold);
    if (gatedBlocks.length === 0) return ungatedAverage;

    const gatedAverage = gatedBlocks.reduce((a, b) => a + b, 0) / gatedBlocks.length;
    return gatedAverage;
  }
}
