# Audio Alchemy Elite - Quick Start

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Production Build

```bash
npm run build
npm start
```

## Usage

1. **Select a Preset**: Choose from 6 professional mastering presets
2. **Upload Audio**: Click "Select Audio File" and choose your track
3. **Processing**: Audio is automatically processed through the mastering chain
4. **Review**: Check loudness levels and waveform
5. **Export**: Click "Export Mastered Audio" to download

## Presets Explained

### Studio Master
Reference-grade mastering. Use for professional releases requiring maximum quality.

### Vintage Warmth
Classic analog character with rich odd harmonics. Adds warmth and character.

### Modern Punch
Aggressive dynamics with maximum impact. For genres requiring heavy compression.

### Transparent Clarity
Minimal processing, maximum fidelity. Preserves original character.

### Cinematic Width
Expansive stereo field. Use for dramatic, wide mixes.

### Streaming Optimized
LUFS-matched for Spotify, Apple Music, Tidal. Ensures proper normalization.

## Technical Details

- **Sample Rate**: 48kHz (desktop), 44.1kHz (mobile)
- **Processing**: Offline rendering for deterministic results
- **Loudness**: ITU-R BS.1770-4 LUFS measurement
- **Gain Staging**: Automatic normalization to -18 dBFS
- **Headroom**: 3 dB headroom maintained

## Mobile Optimization

The application automatically detects mobile devices and optimizes:
- Lower sample rate (44.1kHz)
- Smaller processing blocks
- Battery-conscious algorithms

Quality is maintained while prioritizing battery life.

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed signal flow and DSP module documentation.

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for Replit deployment instructions.
