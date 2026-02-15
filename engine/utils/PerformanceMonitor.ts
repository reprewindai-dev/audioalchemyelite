/**
 * Performance monitoring for audio processing
 * Tracks processing time and memory usage
 */
export class PerformanceMonitor {
  private static metrics: Map<string, number[]> = new Map();

  static start(label: string): () => void {
    const startTime = performance.now();
    const startMemory = (performance as any).memory?.usedJSHeapSize || 0;

    return () => {
      const endTime = performance.now();
      const endMemory = (performance as any).memory?.usedJSHeapSize || 0;
      const duration = endTime - startTime;
      const memoryDelta = endMemory - startMemory;

      if (!this.metrics.has(label)) {
        this.metrics.set(label, []);
      }

      this.metrics.get(label)!.push(duration);

      if (process.env.NODE_ENV === 'development') {
        console.log(`[Performance] ${label}: ${duration.toFixed(2)}ms, Memory: ${(memoryDelta / 1024 / 1024).toFixed(2)}MB`);
      }
    };
  }

  static getAverage(label: string): number {
    const values = this.metrics.get(label);
    if (!values || values.length === 0) return 0;
    return values.reduce((a, b) => a + b, 0) / values.length;
  }

  static getAllMetrics(): Record<string, number> {
    const result: Record<string, number> = {};
    this.metrics.forEach((values, label) => {
      result[label] = this.getAverage(label);
    });
    return result;
  }

  static reset(): void {
    this.metrics.clear();
  }
}
