import { render, screen } from '@testing-library/react';
import PresetSelector from '@/components/PresetSelector';
import { usePresetStore } from '@/store/presetStore';

jest.mock('@/store/presetStore');

describe('PresetSelector', () => {
  beforeEach(() => {
    (usePresetStore as jest.Mock).mockReturnValue({
      selectedPreset: 'studio-master',
      setSelectedPreset: jest.fn(),
    });
  });

  it('should render preset selector', () => {
    render(<PresetSelector />);
    expect(screen.getByText('Presets')).toBeInTheDocument();
  });

  it('should display all presets', () => {
    render(<PresetSelector />);
    expect(screen.getByText('Studio Master')).toBeInTheDocument();
    expect(screen.getByText('Vintage Warmth')).toBeInTheDocument();
    expect(screen.getByText('Modern Punch')).toBeInTheDocument();
  });
});
