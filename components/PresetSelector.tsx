'use client';

import { usePresetStore } from '@/store/presetStore';
import { PRESETS } from '@/engine/presets';

export default function PresetSelector() {
  const { selectedPreset, setSelectedPreset } = usePresetStore();

  return (
    <div className="bg-elite-surface border border-elite-border rounded-lg p-6">
      <h2 className="text-lg font-light mb-6 text-white">Presets</h2>
      <div className="space-y-2">
        {PRESETS.map((preset) => (
          <button
            key={preset.id}
            onClick={() => setSelectedPreset(preset.id)}
            className={`w-full text-left px-4 py-3 rounded-lg border transition-all duration-300 ${
              selectedPreset === preset.id
                ? 'border-elite-gold bg-elite-elevated text-elite-gold'
                : 'border-elite-border bg-elite-dark text-gray-300 hover:border-elite-border hover:bg-elite-surface'
            }`}
          >
            <div className="font-medium text-sm">{preset.name}</div>
            <div className="text-xs text-elite-border mt-1">{preset.description}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
