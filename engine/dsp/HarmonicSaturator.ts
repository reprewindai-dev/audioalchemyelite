/**
 * Harmonic saturation with odd/even harmonic control
 * Models analog saturation characteristics
 */
export class HarmonicSaturator {
  createNode(
    context: AudioContext | OfflineAudioContext,
    config: {
      amount: number;
      harmonics: 'odd' | 'even' | 'both';
    }
  ): ScriptProcessorNode {
    const node = context.createScriptProcessor(4096, 2, 2);

    node.onaudioprocess = (e) => {
      const input = e.inputBuffer;
      const output = e.outputBuffer;
      const inputData = input.getChannelData(0);
      const outputData = output.getChannelData(0);

      for (let i = 0; i < inputData.length; i++) {
        const sample = inputData[i];
        let saturated = sample;

        // Apply saturation based on harmonic type
        if (config.harmonics === 'odd' || config.harmonics === 'both') {
          // Odd harmonics (tube-like)
          const cubed = sample * sample * sample;
          saturated += cubed * config.amount * 0.5;
        }

        if (config.harmonics === 'even' || config.harmonics === 'both') {
          // Even harmonics (tape-like)
          const squared = sample * sample * Math.sign(sample);
          saturated += squared * config.amount * 0.3;
        }

        // Soft clipping to prevent overs
        saturated = this.softClip(saturated, 0.95);

        outputData[i] = saturated;
      }
    };

    return node;
  }

  private softClip(sample: number, threshold: number): number {
    if (Math.abs(sample) < threshold) return sample;

    const sign = Math.sign(sample);
    const abs = Math.abs(sample);
    const over = abs - threshold;
    const soft = threshold + over / (1 + over / (1 - threshold));

    return sign * soft;
  }
}
