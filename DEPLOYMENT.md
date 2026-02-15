# Audio Alchemy Elite - Deployment Guide

## Replit Deployment

1. **Import Project**
   - Create new Repl
   - Import from GitHub or upload files
   - Select "Node.js" template

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment**
   - No environment variables required for basic operation
   - For production, set `NODE_ENV=production`

4. **Run Development Server**
   ```bash
   npm run dev
   ```

5. **Build for Production**
   ```bash
   npm run build
   npm start
   ```

## Features

- **Studio-Grade DSP**: Multiband compression, dynamic EQ, harmonic saturation
- **Loudness-Aware**: ITU-R BS.1770-4 LUFS measurement
- **Gain-Staged**: Automatic normalization and headroom checking
- **Phase-Conscious**: Proper filter implementations
- **Mobile Optimized**: Adaptive quality based on device capabilities
- **Premium Presets**: 6 professional mastering presets

## Architecture

- **Frontend**: Next.js 14 with React 18
- **Audio Engine**: Web Audio API with OfflineAudioContext
- **DSP Modules**: Modular, explainable algorithms
- **State Management**: Zustand for preset selection

## Performance

- **Desktop**: 48kHz processing, full quality
- **Mobile**: 44.1kHz processing, optimized for battery
- **Processing**: Offline rendering for deterministic results
