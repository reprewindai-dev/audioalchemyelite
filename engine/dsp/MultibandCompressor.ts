/**
 * Multiband compressor with independent low/mid/high band processing
 * Gain-staged, phase-conscious implementation
 */
export class MultibandCompressor {
  createNode(
    context: AudioContext | OfflineAudioContext,
    config: {
      lowThreshold: number;
      midThreshold: number;
      highThreshold: number;
      ratio: number;
      attack: number;
      release: number;
    }
  ): ScriptProcessorNode {
    const node = context.createScriptProcessor(4096, 2, 2);
    const sampleRate = context.sampleRate;

    // Crossover frequencies
    const lowFreq = 200;
    const highFreq = 5000;

    // Create filters for band splitting
    const { BiquadFilter } = require('./BiquadFilter');
    const lowFilter = new BiquadFilter();
    lowFilter.setLowpass(lowFreq, 0.707, sampleRate);
    
    const highFilter = new BiquadFilter();
    highFilter.setHighpass(highFreq, 0.707, sampleRate);
    
    const midLowFilter = new BiquadFilter();
    midLowFilter.setLowpass(highFreq, 0.707, sampleRate);
    
    const midHighFilter = new BiquadFilter();
    midHighFilter.setHighpass(lowFreq, 0.707, sampleRate);

    // Compressor state
    const lowEnvelope = { value: 0 };
    const midEnvelope = { value: 0 };
    const highEnvelope = { value: 0 };

    node.onaudioprocess = (e) => {
      const input = e.inputBuffer;
      const output = e.outputBuffer;
      const inputData = input.getChannelData(0);
      const outputData = output.getChannelData(0);

      for (let i = 0; i < inputData.length; i++) {
        const sample = inputData[i];

        // Split into bands using proper crossover filters
        const low = lowFilter.process(sample);
        const high = highFilter.process(sample);
        const fullRange = midLowFilter.process(sample);
        const midOnly = midHighFilter.process(fullRange);
        const mid = midOnly;

        // Compress each band
        const lowGain = this.compress(
          low,
          config.lowThreshold,
          config.ratio,
          config.attack,
          config.release,
          lowEnvelope,
          sampleRate
        );
        const midGain = this.compress(
          mid,
          config.midThreshold,
          config.ratio,
          config.attack,
          config.release,
          midEnvelope,
          sampleRate
        );
        const highGain = this.compress(
          high,
          config.highThreshold,
          config.ratio,
          config.attack,
          config.release,
          highEnvelope,
          sampleRate
        );

        // Recombine bands
        outputData[i] = low * lowGain + mid * midGain + high * highGain;
      }
    };

    return node;
  }

  private compress(
    sample: number,
    threshold: number,
    ratio: number,
    attack: number,
    release: number,
    envelope: { value: number },
    sampleRate: number
  ): number {
    const level = Math.abs(sample);
    const targetLevel = Math.max(level, envelope.value);

    // Envelope follower
    const attackCoeff = Math.exp(-1 / (attack * sampleRate));
    const releaseCoeff = Math.exp(-1 / (release * sampleRate));

    if (targetLevel > envelope.value) {
      envelope.value = targetLevel + (envelope.value - targetLevel) * attackCoeff;
    } else {
      envelope.value = targetLevel + (envelope.value - targetLevel) * releaseCoeff;
    }

    // Calculate gain reduction
    const dbLevel = 20 * Math.log10(Math.max(envelope.value, 0.0001));
    if (dbLevel <= threshold) return 1.0;

    const overThreshold = dbLevel - threshold;
    const gainReduction = overThreshold / ratio;
    const targetDb = threshold + gainReduction;
    const gainDb = targetDb - dbLevel;

    return Math.pow(10, gainDb / 20);
  }

}
