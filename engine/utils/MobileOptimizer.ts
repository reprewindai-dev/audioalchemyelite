/**
 * Mobile optimization utilities
 * Detects device capabilities and adjusts processing quality accordingly
 */
export class MobileOptimizer {
  static isMobile(): boolean {
    if (typeof window === 'undefined') return false;
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );
  }

  static getOptimalSampleRate(): number {
    if (this.isMobile()) {
      // Mobile: prioritize battery life, use 44.1kHz
      return 44100;
    }
    // Desktop: use 48kHz for better quality
    return 48000;
  }

  static getOptimalBlockSize(sampleRate: number): number {
    if (this.isMobile()) {
      // Smaller blocks for lower latency on mobile
      return 2048;
    }
    // Larger blocks for desktop (better efficiency)
    return 4096;
  }

  static shouldUseOversampling(): boolean {
    // Only use oversampling on desktop for true peak limiting
    return !this.isMobile();
  }

  static getMaxConcurrentProcessing(): number {
    if (this.isMobile()) {
      // Limit concurrent processing on mobile
      return 1;
    }
    return 2;
  }
}
