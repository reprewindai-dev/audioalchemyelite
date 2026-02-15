import { create } from 'zustand';

interface PresetStore {
  selectedPreset: string;
  setSelectedPreset: (presetId: string) => void;
}

export const usePresetStore = create<PresetStore>((set) => ({
  selectedPreset: 'studio-master',
  setSelectedPreset: (presetId) => set({ selectedPreset: presetId }),
}));
