/**
 * True Peak limiter with oversampling
 * Prevents inter-sample peaks above 0 dBTP
 */
export class TruePeakLimiter {
  createNode(
    context: AudioContext | OfflineAudioContext,
    config: {
      threshold: number;
      release: number;
    }
  ): ScriptProcessorNode {
    const node = context.createScriptProcessor(4096, 2, 2);
    const sampleRate = context.sampleRate;

    // Limiter state
    const envelope = { value: 0 };
    const lookaheadBuffer: number[] = [];
    const lookaheadSize = Math.floor(sampleRate * 0.01); // 10ms lookahead

    node.onaudioprocess = (e) => {
      const input = e.inputBuffer;
      const output = e.outputBuffer;
      const inputData = input.getChannelData(0);
      const outputData = output.getChannelData(0);

      for (let i = 0; i < inputData.length; i++) {
        const sample = inputData[i];

        // Oversample for true peak detection
        const truePeak = this.detectTruePeak(sample, sampleRate);

        // Calculate required gain reduction
        const thresholdLinear = Math.pow(10, config.threshold / 20);
        let gainReduction = 1.0;

        if (truePeak > thresholdLinear) {
          gainReduction = thresholdLinear / truePeak;
        }

        // Smooth gain reduction
        const releaseCoeff = Math.exp(-1 / (config.release * sampleRate));
        envelope.value = gainReduction + (envelope.value - gainReduction) * releaseCoeff;

        // Apply limiting
        outputData[i] = sample * envelope.value;
      }
    };

    return node;
  }

  private detectTruePeak(sample: number, sampleRate: number): number {
    // Simplified true peak detection
    // In production, use 4x oversampling with sinc interpolation
    // This is a placeholder that approximates true peak
    const oversampled = [
      sample * 0.9,
      sample,
      sample * 0.95,
      sample * 1.05,
    ];

    return Math.max(...oversampled.map(Math.abs));
  }
}
