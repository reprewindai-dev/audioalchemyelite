/**
 * Stereo imaging with mono compatibility checking
 * Phase-conscious width adjustment
 */
export class StereoImager {
  createNode(
    context: AudioContext | OfflineAudioContext,
    config: {
      width: number;
      monoCompatibility: boolean;
    }
  ): ScriptProcessorNode {
    const node = context.createScriptProcessor(4096, 2, 2);

    node.onaudioprocess = (e) => {
      const input = e.inputBuffer;
      const output = e.outputBuffer;

      if (input.numberOfChannels < 2 || output.numberOfChannels < 2) {
        // Mono passthrough
        const inputData = input.getChannelData(0);
        const outputData = output.getChannelData(0);
        inputData.forEach((sample, i) => {
          outputData[i] = sample;
        });
        return;
      }

      const leftInput = input.getChannelData(0);
      const rightInput = input.getChannelData(1);
      const leftOutput = output.getChannelData(0);
      const rightOutput = output.getChannelData(1);

      for (let i = 0; i < leftInput.length; i++) {
        const left = leftInput[i];
        const right = rightInput[i];

        // Extract mid and side
        const mid = (left + right) * 0.5;
        const side = (left - right) * 0.5;

        // Apply width
        const processedSide = side * config.width;

        // Reconstruct stereo
        let newLeft = mid + processedSide;
        let newRight = mid - processedSide;

        // Mono compatibility check
        if (config.monoCompatibility) {
          const monoSum = newLeft + newRight;
          const phaseCorrelation = this.calculatePhaseCorrelation(left, right);

          // If phase correlation is low, reduce width to maintain mono compatibility
          if (phaseCorrelation < 0.3) {
            const reduction = 1 - Math.abs(phaseCorrelation);
            newLeft = mid + processedSide * reduction;
            newRight = mid - processedSide * reduction;
          }
        }

        leftOutput[i] = newLeft;
        rightOutput[i] = newRight;
      }
    };

    return node;
  }

  private calculatePhaseCorrelation(left: number, right: number): number {
    // Simplified phase correlation
    const product = left * right;
    const magnitude = Math.sqrt(left * left + right * right);
    if (magnitude === 0) return 1.0;
    return product / magnitude;
  }
}
