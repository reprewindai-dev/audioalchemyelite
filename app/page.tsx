'use client';

import { useState, useRef } from 'react';
import { Upload, Download, X } from 'lucide-react';
import PresetSelector from '@/components/PresetSelector';
import ProcessingControls from '@/components/ProcessingControls';
import WaveformDisplay from '@/components/WaveformDisplay';
import MobileWarning from '@/components/MobileWarning';
import { useAudioEngine } from '@/hooks/useAudioEngine';
import { usePresetStore } from '@/store/presetStore';

export default function Home() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { audioEngine, processAudio, isProcessing, error, cancelProcessing } = useAudioEngine();
  const { selectedPreset } = usePresetStore();

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('audio/')) {
      alert('Please select a valid audio file');
      return;
    }

    // Validate file size (max 100MB)
    if (file.size > 100 * 1024 * 1024) {
      alert('File size exceeds 100MB limit');
      return;
    }

    await processAudio(file, selectedPreset);
  };

  return (
    <main className="min-h-screen bg-elite-dark">
      <div className="container mx-auto px-6 py-12">
        {/* Header */}
        <header className="mb-16">
          <h1 className="text-5xl font-light tracking-tight text-white mb-2">
            Audio Alchemy Elite
          </h1>
          <p className="text-elite-border text-sm font-light">
            Studio-grade mastering engine
          </p>
        </header>

        {/* Mobile Warning */}
        <MobileWarning />

        {/* Main Interface */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Presets */}
          <div className="lg:col-span-1">
            <PresetSelector />
          </div>

          {/* Center Column - Waveform & Controls */}
          <div className="lg:col-span-2 space-y-8">
            {/* Waveform Display */}
            <div className="bg-elite-surface border border-elite-border rounded-lg p-6">
              <WaveformDisplay />
            </div>

            {/* Processing Controls */}
            <div className="bg-elite-surface border border-elite-border rounded-lg p-6">
              <ProcessingControls />
            </div>

            {/* File Upload */}
            <div className="bg-elite-surface border border-elite-border rounded-lg p-8">
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                onChange={handleFileSelect}
                className="hidden"
                disabled={isProcessing}
              />
              {error && (
                <div className="mb-4 p-4 bg-red-900/20 border border-red-500/50 rounded-lg">
                  <p className="text-sm text-red-400">{error}</p>
                </div>
              )}
              <div className="flex gap-3">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isProcessing}
                  className="flex-1 py-4 px-6 bg-elite-elevated border border-elite-border rounded-lg hover:border-elite-gold transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                  <Upload className="w-5 h-5" />
                  <span className="text-sm font-light">
                    {isProcessing ? 'Processing...' : 'Select Audio File'}
                  </span>
                </button>
                {isProcessing && (
                  <button
                    onClick={cancelProcessing}
                    className="py-4 px-6 bg-elite-elevated border border-elite-border rounded-lg hover:border-red-500 transition-colors duration-300 flex items-center justify-center"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>

            {/* Export */}
            {audioEngine.processedBuffer && (
              <div className="bg-elite-surface border border-elite-gold rounded-lg p-6">
                <button
                  onClick={() => audioEngine.exportAudio()}
                  className="w-full py-4 px-6 bg-elite-gold text-elite-dark rounded-lg hover:bg-opacity-90 transition-opacity duration-300 flex items-center justify-center gap-3 font-medium"
                >
                  <Download className="w-5 h-5" />
                  <span>Export Mastered Audio</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
