import '@testing-library/jest-dom';

// Mock Web Audio API
global.AudioContext = class MockAudioContext {
  constructor(options = {}) {
    this.sampleRate = options.sampleRate || 44100;
    this.state = 'running';
  }
  createBufferSource() {
    return {
      buffer: null,
      connect: jest.fn(),
      start: jest.fn(),
    };
  }
  createScriptProcessor() {
    return {
      connect: jest.fn(),
      onaudioprocess: null,
    };
  }
  decodeAudioData() {
    return Promise.resolve(new AudioBuffer());
  }
};

global.OfflineAudioContext = class MockOfflineAudioContext {
  constructor(channels, length, sampleRate) {
    this.numberOfChannels = channels;
    this.length = length;
    this.sampleRate = sampleRate;
  }
  createBufferSource() {
    return {
      buffer: null,
      connect: jest.fn(),
      start: jest.fn(),
    };
  }
  createScriptProcessor() {
    return {
      connect: jest.fn(),
      onaudioprocess: null,
    };
  }
  async startRendering() {
    const buffer = new AudioBuffer({
      numberOfChannels: this.numberOfChannels,
      length: this.length,
      sampleRate: this.sampleRate,
    });
    return buffer;
  }
};

global.AudioBuffer = class MockAudioBuffer {
  constructor(options = {}) {
    this.numberOfChannels = options.numberOfChannels || 2;
    this.length = options.length || 44100;
    this.sampleRate = options.sampleRate || 44100;
    this._channelData = [];
    for (let i = 0; i < this.numberOfChannels; i++) {
      this._channelData.push(new Float32Array(this.length));
    }
  }
  getChannelData(channel) {
    return this._channelData[channel] || new Float32Array(this.length);
  }
};
