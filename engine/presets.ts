export interface Preset {
  id: string;
  name: string;
  description: string;
  multibandCompression?: {
    lowThreshold: number;
    midThreshold: number;
    highThreshold: number;
    ratio: number;
    attack: number;
    release: number;
  };
  dynamicEQ?: {
    bands: Array<{
      frequency: number;
      q: number;
      gain: number;
      threshold: number;
    }>;
  };
  saturation?: {
    amount: number;
    harmonics: 'odd' | 'even' | 'both';
  };
  stereoImaging?: {
    width: number;
    monoCompatibility: boolean;
  };
  limiting: {
    threshold: number;
    release: number;
  };
}

export const PRESETS: Preset[] = [
  {
    id: 'studio-master',
    name: 'Studio Master',
    description: 'Reference-grade mastering for professional releases',
    multibandCompression: {
      lowThreshold: -12,
      midThreshold: -8,
      highThreshold: -6,
      ratio: 3.5,
      attack: 0.003,
      release: 0.1,
    },
    dynamicEQ: {
      bands: [
        { frequency: 60, q: 1.0, gain: 0, threshold: -18 },
        { frequency: 200, q: 0.7, gain: 1.5, threshold: -12 },
        { frequency: 3000, q: 1.2, gain: 2.0, threshold: -10 },
        { frequency: 8000, q: 1.5, gain: 1.0, threshold: -8 },
      ],
    },
    saturation: {
      amount: 0.15,
      harmonics: 'both',
    },
    stereoImaging: {
      width: 1.05,
      monoCompatibility: true,
    },
    limiting: {
      threshold: -0.3,
      release: 0.05,
    },
  },
  {
    id: 'vintage-warmth',
    name: 'Vintage Warmth',
    description: 'Classic analog character with rich harmonics',
    multibandCompression: {
      lowThreshold: -10,
      midThreshold: -6,
      highThreshold: -4,
      ratio: 2.5,
      attack: 0.005,
      release: 0.15,
    },
    dynamicEQ: {
      bands: [
        { frequency: 80, q: 0.8, gain: 2.5, threshold: -15 },
        { frequency: 400, q: 0.6, gain: 2.0, threshold: -12 },
        { frequency: 2000, q: 1.0, gain: -1.5, threshold: -8 },
        { frequency: 10000, q: 1.5, gain: -2.0, threshold: -6 },
      ],
    },
    saturation: {
      amount: 0.4,
      harmonics: 'odd',
    },
    stereoImaging: {
      width: 0.92,
      monoCompatibility: true,
    },
    limiting: {
      threshold: -0.5,
      release: 0.08,
    },
  },
  {
    id: 'modern-punch',
    name: 'Modern Punch',
    description: 'Aggressive dynamics with maximum impact',
    multibandCompression: {
      lowThreshold: -14,
      midThreshold: -10,
      highThreshold: -8,
      ratio: 4.5,
      attack: 0.001,
      release: 0.08,
    },
    dynamicEQ: {
      bands: [
        { frequency: 50, q: 1.2, gain: 3.0, threshold: -20 },
        { frequency: 150, q: 0.9, gain: 2.5, threshold: -15 },
        { frequency: 5000, q: 1.5, gain: 2.0, threshold: -12 },
      ],
    },
    saturation: {
      amount: 0.25,
      harmonics: 'both',
    },
    stereoImaging: {
      width: 1.1,
      monoCompatibility: true,
    },
    limiting: {
      threshold: -0.2,
      release: 0.03,
    },
  },
  {
    id: 'transparent-clarity',
    name: 'Transparent Clarity',
    description: 'Minimal processing, maximum fidelity',
    multibandCompression: {
      lowThreshold: -8,
      midThreshold: -6,
      highThreshold: -4,
      ratio: 2.0,
      attack: 0.002,
      release: 0.12,
    },
    dynamicEQ: {
      bands: [
        { frequency: 100, q: 0.8, gain: 0.5, threshold: -18 },
        { frequency: 5000, q: 1.0, gain: 1.0, threshold: -14 },
      ],
    },
    saturation: {
      amount: 0.05,
      harmonics: 'even',
    },
    stereoImaging: {
      width: 1.0,
      monoCompatibility: true,
    },
    limiting: {
      threshold: -0.3,
      release: 0.06,
    },
  },
  {
    id: 'cinematic-width',
    name: 'Cinematic Width',
    description: 'Expansive stereo field for dramatic impact',
    multibandCompression: {
      lowThreshold: -10,
      midThreshold: -7,
      highThreshold: -5,
      ratio: 3.0,
      attack: 0.004,
      release: 0.1,
    },
    dynamicEQ: {
      bands: [
        { frequency: 200, q: 0.7, gain: 1.0, threshold: -16 },
        { frequency: 3000, q: 1.2, gain: 2.5, threshold: -12 },
        { frequency: 12000, q: 1.8, gain: 2.0, threshold: -10 },
      ],
    },
    saturation: {
      amount: 0.22,
      harmonics: 'both',
    },
    stereoImaging: {
      width: 1.25,
      monoCompatibility: false,
    },
    limiting: {
      threshold: -0.4,
      release: 0.07,
    },
  },
  {
    id: 'streaming-optimized',
    name: 'Streaming Optimized',
    description: 'LUFS-matched for Spotify, Apple Music, Tidal',
    multibandCompression: {
      lowThreshold: -12,
      midThreshold: -8,
      highThreshold: -6,
      ratio: 3.0,
      attack: 0.003,
      release: 0.1,
    },
    dynamicEQ: {
      bands: [
        { frequency: 60, q: 1.0, gain: 0, threshold: -20 },
        { frequency: 250, q: 0.8, gain: 1.0, threshold: -14 },
        { frequency: 4000, q: 1.2, gain: 1.5, threshold: -11 },
      ],
    },
    saturation: {
      amount: 0.12,
      harmonics: 'both',
    },
    stereoImaging: {
      width: 1.0,
      monoCompatibility: true,
    },
    limiting: {
      threshold: -1.0,
      release: 0.05,
    },
  },
];
