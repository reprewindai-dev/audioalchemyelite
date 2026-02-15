import { Preset, PRESETS } from './presets';
import { LoudnessAnalyzer } from './dsp/LoudnessAnalyzer';
import { MultibandCompressor } from './dsp/MultibandCompressor';
import { DynamicEQ } from './dsp/DynamicEQ';
import { HarmonicSaturator } from './dsp/HarmonicSaturator';
import { StereoImager } from './dsp/StereoImager';
import { TruePeakLimiter } from './dsp/TruePeakLimiter';
import { GainStager } from './dsp/GainStager';
import { MobileOptimizer } from './utils/MobileOptimizer';
import { PerformanceMonitor } from './utils/PerformanceMonitor';

export class AudioEngine {
  audioContext: AudioContext;
  offlineContext: OfflineAudioContext | null = null;
  audioBuffer: AudioBuffer | null = null;
  processedBuffer: AudioBuffer | null = null;
  loudness: number | null = null;
  isLoaded = false;

  private loudnessAnalyzer: LoudnessAnalyzer;
  private multibandCompressor: MultibandCompressor;
  private dynamicEQ: DynamicEQ;
  private harmonicSaturator: HarmonicSaturator;
  private stereoImager: StereoImager;
  private truePeakLimiter: TruePeakLimiter;

  constructor() {
    const sampleRate = MobileOptimizer.getOptimalSampleRate();
    this.audioContext = new AudioContext({ sampleRate });
    this.loudnessAnalyzer = new LoudnessAnalyzer();
    this.multibandCompressor = new MultibandCompressor();
    this.dynamicEQ = new DynamicEQ();
    this.harmonicSaturator = new HarmonicSaturator();
    this.stereoImager = new StereoImager();
    this.truePeakLimiter = new TruePeakLimiter();
  }

  getPreset(presetId: string): Preset {
    const preset = PRESETS.find((p) => p.id === presetId);
    if (!preset) {
      throw new Error(`Preset not found: ${presetId}`);
    }
    return preset;
  }

  async process(sourceBuffer: AudioBuffer, preset: Preset): Promise<void> {
    const stopTimer = PerformanceMonitor.start('audio-processing');
    
    try {
      // Validate input
      if (!sourceBuffer || sourceBuffer.length === 0) {
        throw new Error('Invalid audio buffer: buffer is empty or null');
      }

      if (sourceBuffer.sampleRate < 8000 || sourceBuffer.sampleRate > 192000) {
        throw new Error(`Invalid sample rate: ${sourceBuffer.sampleRate}Hz`);
      }

      // Gain stage input
      const normalizeTimer = PerformanceMonitor.start('gain-staging');
      const stagedBuffer = GainStager.normalize(sourceBuffer);
      normalizeTimer();
      
      const sampleRate = stagedBuffer.sampleRate;
      const numberOfChannels = stagedBuffer.numberOfChannels;
      const length = stagedBuffer.length;

      // Create offline context for deterministic processing
      this.offlineContext = new OfflineAudioContext(
        numberOfChannels,
        length,
        sampleRate
      );

    // Create source node
    const source = this.offlineContext.createBufferSource();
    source.buffer = stagedBuffer;

    // Build signal chain
    let node: AudioNode = source;

    // 1. Analyze loudness first
    const loudnessNode = this.loudnessAnalyzer.createNode(this.offlineContext);
    node.connect(loudnessNode);
    node = loudnessNode;

    // 2. Multiband compression
    if (preset.multibandCompression) {
      const compressorNode = this.multibandCompressor.createNode(
        this.offlineContext,
        preset.multibandCompression
      );
      node.connect(compressorNode);
      node = compressorNode;
    }

    // 3. Dynamic EQ
    if (preset.dynamicEQ) {
      const eqNode = this.dynamicEQ.createNode(
        this.offlineContext,
        preset.dynamicEQ
      );
      node.connect(eqNode);
      node = eqNode;
    }

    // 4. Harmonic saturation
    if (preset.saturation) {
      const satNode = this.harmonicSaturator.createNode(
        this.offlineContext,
        preset.saturation
      );
      node.connect(satNode);
      node = satNode;
    }

    // 5. Stereo imaging
    if (preset.stereoImaging) {
      const stereoNode = this.stereoImager.createNode(
        this.offlineContext,
        preset.stereoImaging
      );
      node.connect(stereoNode);
      node = stereoNode;
    }

    // 6. True Peak limiting (always last)
    const limiterNode = this.truePeakLimiter.createNode(
      this.offlineContext,
      preset.limiting
    );
    node.connect(limiterNode);
    limiterNode.connect(this.offlineContext.destination);

    // Start processing
    source.start(0);
    this.processedBuffer = await this.offlineContext.startRendering();

    // Verify headroom
    if (!GainStager.checkHeadroom(this.processedBuffer)) {
      console.warn('Warning: Output exceeds headroom threshold');
    }

      // Analyze final loudness
      const analyzeTimer = PerformanceMonitor.start('loudness-analysis');
      this.loudness = await this.loudnessAnalyzer.analyze(this.processedBuffer);
      analyzeTimer();

      this.audioBuffer = stagedBuffer;
      this.isLoaded = true;
      stopTimer();
    } catch (error) {
      stopTimer();
      this.isLoaded = false;
      this.processedBuffer = null;
      throw new Error(`Audio processing failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  exportAudio(): void {
    if (!this.processedBuffer) {
      throw new Error('No processed audio available. Process audio first.');
    }

    const sampleRate = this.processedBuffer.sampleRate;
    const numberOfChannels = this.processedBuffer.numberOfChannels;
    const length = this.processedBuffer.length;

    // Convert to WAV
    const buffer = new ArrayBuffer(44 + length * numberOfChannels * 2);
    const view = new DataView(buffer);
    const channels: Float32Array[] = [];

    for (let i = 0; i < numberOfChannels; i++) {
      channels.push(this.processedBuffer.getChannelData(i));
    }

    // WAV header
    const writeString = (offset: number, string: string) => {
      for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
      }
    };

    writeString(0, 'RIFF');
    view.setUint32(4, 36 + length * numberOfChannels * 2, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numberOfChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * numberOfChannels * 2, true);
    view.setUint16(32, numberOfChannels * 2, true);
    view.setUint16(34, 16, true);
    writeString(36, 'data');
    view.setUint32(40, length * numberOfChannels * 2, true);

    // Audio data
    let offset = 44;
    for (let i = 0; i < length; i++) {
      for (let channel = 0; channel < numberOfChannels; channel++) {
        const sample = Math.max(-1, Math.min(1, channels[channel][i]));
        view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
        offset += 2;
      }
    }

    // Download
    const blob = new Blob([buffer], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mastered-${Date.now()}.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}
