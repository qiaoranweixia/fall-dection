import { ALARM_FREQUENCY } from '../constants';

class AudioService {
  private audioCtx: AudioContext | null = null;
  private oscillator: OscillatorNode | null = null;
  private gainNode: GainNode | null = null;

  private init() {
    if (!this.audioCtx) {
      this.audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  public startAlarm() {
    this.init();
    if (this.audioCtx && !this.oscillator) {
      this.oscillator = this.audioCtx.createOscillator();
      this.gainNode = this.audioCtx.createGain();

      this.oscillator.type = 'square';
      this.oscillator.frequency.setValueAtTime(ALARM_FREQUENCY, this.audioCtx.currentTime);
      
      // Pulsing effect
      this.gainNode.gain.setValueAtTime(1, this.audioCtx.currentTime);
      
      this.oscillator.connect(this.gainNode);
      this.gainNode.connect(this.audioCtx.destination);
      this.oscillator.start();
    }
  }

  public stopAlarm() {
    if (this.oscillator) {
      this.oscillator.stop();
      this.oscillator.disconnect();
      this.oscillator = null;
    }
    if (this.gainNode) {
      this.gainNode.disconnect();
      this.gainNode = null;
    }
  }
}

export const audioService = new AudioService();