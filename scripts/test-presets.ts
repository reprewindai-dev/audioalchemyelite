/**
 * Preset Testing Script
 * Tests all presets to ensure they are distinct and maintain quality
 */

import { AudioEngine } from '../engine/AudioEngine';
import { PRESETS } from '../engine/presets';
import { AudioAnalyzer } from '../engine/utils/AudioAnalyzer';

async function testPresets() {
  console.log('🎵 Audio Alchemy Elite - Preset Testing Suite\n');
  console.log('='.repeat(60));

  const engine = new AudioEngine();
  
  // Create test signal
  const sampleRate = 44100;
  const duration = 5;
  const length = sampleRate * duration;
  
  const testBuffer = new AudioBuffer({
    numberOfChannels: 2,
    length,
    sampleRate,
  });

  const leftChannel = testBuffer.getChannelData(0);
  const rightChannel = testBuffer.getChannelData(1);

  // Generate comprehensive test signal
  for (let i = 0; i < length; i++) {
    const t = i / sampleRate;
    const bass = Math.sin(2 * Math.PI * 60 * t) * 0.3;
    const mid = Math.sin(2 * Math.PI * 440 * t) * 0.4;
    const high = Math.sin(2 * Math.PI * 5000 * t) * 0.2;
    const dynamics = 0.5 + 0.5 * Math.sin(2 * Math.PI * 0.5 * t);
    const sample = (bass + mid + high) * dynamics;
    leftChannel[i] = sample;
    rightChannel[i] = sample * 0.9;
  }

  const results: Map<string, {
    buffer: AudioBuffer;
    rms: number;
    peak: number;
    dynamicRange: number;
    stereoWidth: number;
    harmonics: number;
    quality: { passed: boolean; issues: string[] };
  }> = new Map();

  console.log('\n📊 Processing presets...\n');

  // Process each preset
  for (const preset of PRESETS) {
    try {
      await engine.process(testBuffer, preset);
      
      if (!engine.processedBuffer) {
        console.error(`❌ ${preset.name}: Failed to process`);
        continue;
      }

      const buffer = engine.processedBuffer;
      const rms = AudioAnalyzer.calculateRMS(buffer);
      const peak = AudioAnalyzer.calculatePeak(buffer);
      const dynamicRange = AudioAnalyzer.calculateDynamicRange(buffer);
      const stereoWidth = AudioAnalyzer.calculateStereoWidth(buffer);
      const harmonics = AudioAnalyzer.detectHarmonicContent(buffer);
      const quality = AudioAnalyzer.verifyQuality(testBuffer, buffer);

      results.set(preset.id, {
        buffer,
        rms,
        peak,
        dynamicRange,
        stereoWidth,
        harmonics,
        quality,
      });

      const status = quality.passed ? '✅' : '⚠️';
      console.log(`${status} ${preset.name}`);
      console.log(`   RMS: ${(20 * Math.log10(rms)).toFixed(2)} dB`);
      console.log(`   Peak: ${(20 * Math.log10(peak)).toFixed(2)} dB`);
      console.log(`   Dynamic Range: ${dynamicRange.toFixed(2)} dB`);
      console.log(`   Stereo Width: ${stereoWidth.toFixed(3)}`);
      console.log(`   Harmonics: ${harmonics.toFixed(4)}`);
      
      if (!quality.passed) {
        console.log(`   ⚠️  Issues: ${quality.issues.join(', ')}`);
      }
      console.log('');
    } catch (error) {
      console.error(`❌ ${preset.name}: ${error}`);
    }
  }

  // Compare presets
  console.log('\n🔍 Preset Distinctiveness Analysis\n');
  console.log('='.repeat(60));

  const presetIds = Array.from(results.keys());
  const comparisons: Array<{
    preset1: string;
    preset2: string;
    differences: ReturnType<typeof AudioAnalyzer.compareBuffers>;
  }> = [];

  for (let i = 0; i < presetIds.length; i++) {
    for (let j = i + 1; j < presetIds.length; j++) {
      const preset1 = PRESETS.find(p => p.id === presetIds[i])!;
      const preset2 = PRESETS.find(p => p.id === presetIds[j])!;
      const result1 = results.get(presetIds[i])!;
      const result2 = results.get(presetIds[j])!;

      const differences = AudioAnalyzer.compareBuffers(result1.buffer, result2.buffer);
      comparisons.push({
        preset1: preset1.name,
        preset2: preset2.name,
        differences,
      });
    }
  }

  // Sort by total difference
  comparisons.sort((a, b) => {
    const totalA = a.differences.rmsDifference + a.differences.dynamicRangeDifference;
    const totalB = b.differences.rmsDifference + b.differences.dynamicRangeDifference;
    return totalB - totalA;
  });

  console.log('\nTop 5 Most Distinct Preset Pairs:\n');
  comparisons.slice(0, 5).forEach((comp, idx) => {
    console.log(`${idx + 1}. ${comp.preset1} vs ${comp.preset2}`);
    console.log(`   RMS Diff: ${comp.differences.rmsDifference.toFixed(2)} dB`);
    console.log(`   Dynamic Range Diff: ${comp.differences.dynamicRangeDifference.toFixed(2)} dB`);
    console.log(`   Stereo Width Diff: ${comp.differences.stereoWidthDifference.toFixed(3)}`);
    console.log(`   Harmonic Diff: ${comp.differences.harmonicDifference.toFixed(4)}`);
    console.log('');
  });

  // Quality summary
  console.log('\n✅ Quality Summary\n');
  console.log('='.repeat(60));

  let passedCount = 0;
  let failedCount = 0;

  results.forEach((result, presetId) => {
    const preset = PRESETS.find(p => p.id === presetId)!;
    if (result.quality.passed) {
      passedCount++;
    } else {
      failedCount++;
      console.log(`⚠️  ${preset.name}:`);
      result.quality.issues.forEach(issue => {
        console.log(`   - ${issue}`);
      });
    }
  });

  console.log(`\n✅ Passed: ${passedCount}/${PRESETS.length}`);
  if (failedCount > 0) {
    console.log(`⚠️  Failed: ${failedCount}/${PRESETS.length}`);
  }

  console.log('\n' + '='.repeat(60));
  console.log('\n🎉 Preset testing complete!\n');
}

// Run if executed directly
if (require.main === module) {
  testPresets().catch(console.error);
}

export { testPresets };
