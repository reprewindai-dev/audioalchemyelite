/**
 * Dynamic EQ with frequency-dependent compression
 * Linear phase option for phase-conscious processing
 */
export class DynamicEQ {
  createNode(
    context: AudioContext | OfflineAudioContext,
    config: {
      bands: Array<{
        frequency: number;
        q: number;
        gain: number;
        threshold: number;
      }>;
    }
  ): ScriptProcessorNode {
    const node = context.createScriptProcessor(4096, 2, 2);
    const sampleRate = context.sampleRate;

    // Build filter bank for each band
    const filters = config.bands.map((band) =>
      this.createPeakFilter(band.frequency, band.q, sampleRate)
    );

    // Envelope followers for each band
    const envelopes = config.bands.map(() => ({ value: 0 }));

    node.onaudioprocess = (e) => {
      const input = e.inputBuffer;
      const output = e.outputBuffer;
      const inputData = input.getChannelData(0);
      const outputData = output.getChannelData(0);

      for (let i = 0; i < inputData.length; i++) {
        let sample = inputData[i];

        // Apply dynamic EQ to each band
        for (let j = 0; j < config.bands.length; j++) {
          const band = config.bands[j];
          const filter = filters[j];
          const envelope = envelopes[j];

          // Extract band
          const bandSignal = this.applyPeakFilter(sample, filter, sampleRate);

          // Measure level
          const level = Math.abs(bandSignal);
          const attackCoeff = Math.exp(-1 / (0.003 * sampleRate));
          const releaseCoeff = Math.exp(-1 / (0.1 * sampleRate));

          if (level > envelope.value) {
            envelope.value = level + (envelope.value - level) * attackCoeff;
          } else {
            envelope.value = level + (envelope.value - level) * releaseCoeff;
          }

          // Calculate dynamic gain
          const dbLevel = 20 * Math.log10(Math.max(envelope.value, 0.0001));
          let dynamicGain = 1.0;

          if (dbLevel > band.threshold) {
            // Reduce gain when over threshold
            const overThreshold = dbLevel - band.threshold;
            const reduction = Math.min(overThreshold / 10, band.gain);
            dynamicGain = Math.pow(10, (band.gain - reduction) / 20);
          } else {
            dynamicGain = Math.pow(10, band.gain / 20);
          }

          // Apply to band
          sample += bandSignal * (dynamicGain - 1.0);
        }

        outputData[i] = sample;
      }
    };

    return node;
  }

  private createPeakFilter(
    frequency: number,
    q: number,
    sampleRate: number
  ): any {
    const { BiquadFilter } = require('./BiquadFilter');
    const filter = new BiquadFilter();
    filter.setPeak(frequency, q, 0, sampleRate);
    return filter;
  }

  private applyPeakFilter(
    sample: number,
    filter: any,
    sampleRate: number
  ): number {
    return filter.process(sample);
  }
}
