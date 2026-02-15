import { PRESETS } from '@/engine/presets';

describe('Presets', () => {
  it('should have all required presets', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(6);
    
    const presetIds = PRESETS.map(p => p.id);
    expect(presetIds).toContain('studio-master');
    expect(presetIds).toContain('vintage-warmth');
    expect(presetIds).toContain('modern-punch');
    expect(presetIds).toContain('transparent-clarity');
    expect(presetIds).toContain('cinematic-width');
    expect(presetIds).toContain('streaming-optimized');
  });

  it('should have unique preset IDs', () => {
    const ids = PRESETS.map(p => p.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });

  it('should have valid preset structure', () => {
    PRESETS.forEach(preset => {
      expect(preset).toHaveProperty('id');
      expect(preset).toHaveProperty('name');
      expect(preset).toHaveProperty('description');
      expect(preset).toHaveProperty('limiting');
      
      expect(typeof preset.id).toBe('string');
      expect(typeof preset.name).toBe('string');
      expect(typeof preset.description).toBe('string');
      expect(typeof preset.limiting.threshold).toBe('number');
      expect(typeof preset.limiting.release).toBe('number');
    });
  });

  it('should have noticeable preset names', () => {
    PRESETS.forEach(preset => {
      expect(preset.name.length).toBeGreaterThan(5);
      expect(preset.name).not.toMatch(/^(basic|simple|easy|test)/i);
    });
  });
});
