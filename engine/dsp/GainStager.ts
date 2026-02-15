/**
 * Gain staging utility
 * Ensures proper signal levels throughout the processing chain
 */
export class GainStager {
  private static readonly TARGET_LEVEL = -18; // dBFS
  private static readonly HEADROOM = 3; // dB

  static normalize(buffer: AudioBuffer): AudioBuffer {
    const sampleRate = buffer.sampleRate;
    const numberOfChannels = buffer.numberOfChannels;
    const length = buffer.length;

    // Find peak level
    let peak = 0;
    for (let channel = 0; channel < numberOfChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < length; i++) {
        peak = Math.max(peak, Math.abs(channelData[i]));
      }
    }

    if (peak === 0) return buffer;

    // Calculate gain adjustment
    const peakDb = 20 * Math.log10(peak);
    const targetGainDb = this.TARGET_LEVEL - peakDb;
    const gain = Math.pow(10, targetGainDb / 20);

    // Apply gain
    const outputBuffer = new AudioBuffer({
      length,
      numberOfChannels,
      sampleRate,
    });

    for (let channel = 0; channel < numberOfChannels; channel++) {
      const inputData = buffer.getChannelData(channel);
      const outputData = outputBuffer.getChannelData(channel);
      for (let i = 0; i < length; i++) {
        outputData[i] = inputData[i] * gain;
      }
    }

    return outputBuffer;
  }

  static checkHeadroom(buffer: AudioBuffer): boolean {
    const numberOfChannels = buffer.numberOfChannels;
    const length = buffer.length;

    for (let channel = 0; channel < numberOfChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < length; i++) {
        const level = Math.abs(channelData[i]);
        const levelDb = 20 * Math.log10(Math.max(level, 0.0001));
        if (levelDb > -this.HEADROOM) {
          return false;
        }
      }
    }

    return true;
  }
}
