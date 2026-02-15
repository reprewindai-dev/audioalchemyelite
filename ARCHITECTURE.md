# Audio Alchemy Elite - Architecture

## Signal Flow

```
Input Audio
    ↓
Gain Staging (normalize to -18 dBFS)
    ↓
Loudness Analysis (ITU-R BS.1770-4)
    ↓
Multiband Compressor (low/mid/high)
    ↓
Dynamic EQ (frequency-dependent compression)
    ↓
Harmonic Saturation (odd/even harmonics)
    ↓
Stereo Imaging (width + mono compatibility)
    ↓
True Peak Limiting (oversampled)
    ↓
Headroom Check
    ↓
Output Audio
```

## DSP Modules

### LoudnessAnalyzer
- Implements ITU-R BS.1770-4 standard
- K-weighting filter
- Gated loudness measurement
- Returns LUFS value

### MultibandCompressor
- Three-band crossover (200Hz, 5kHz)
- Independent compression per band
- Envelope follower with attack/release
- Gain-staged output

### DynamicEQ
- Configurable frequency bands
- Threshold-based dynamic gain
- Peak filter implementation
- Frequency-dependent compression

### HarmonicSaturator
- Odd harmonics (tube-like)
- Even harmonics (tape-like)
- Soft clipping
- Configurable amount

### StereoImager
- Mid/side processing
- Width adjustment
- Mono compatibility checking
- Phase correlation analysis

### TruePeakLimiter
- Oversampled peak detection
- Prevents inter-sample peaks
- Smooth gain reduction
- Configurable threshold

## Quality Assurance

- **Gain Staging**: Automatic normalization to -18 dBFS
- **Headroom**: 3 dB headroom verification
- **Phase**: Proper filter implementations
- **Loudness**: LUFS-aware processing
- **Mobile**: Adaptive quality based on device

## Presets

1. **Studio Master**: Reference-grade mastering
2. **Vintage Warmth**: Classic analog character
3. **Modern Punch**: Aggressive dynamics
4. **Transparent Clarity**: Minimal processing
5. **Cinematic Width**: Expansive stereo field
6. **Streaming Optimized**: LUFS-matched for platforms
