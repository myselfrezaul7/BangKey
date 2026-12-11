import { VoiceRumbleSettings } from '../types';

// Synthesized tactile keypress audio & Gboard-style voice rumble cues using Web Audio API

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function warmAudioContext(): void {
  try {
    const ctx = getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  } catch {
    // Ignore early warm failures
  }
}

export function playKeyClick(
  isSpaceOrAction = false,
  soundType: 'mechanical' | 'soft' | 'bubble' = 'soft'
): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;

    if (soundType === 'mechanical') {
      const freq = isSpaceOrAction ? 180 : 340 + Math.random() * 40;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.04);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.04);
    } else if (soundType === 'soft') {
      const freq = isSpaceOrAction ? 120 : 220;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(50, now + 0.045);

      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.045);
    } else {
      const freq = isSpaceOrAction ? 240 : 420;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.055);

      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.055);
    }
  } catch {
    // Graceful silent fallback
  }
}

export function playTrackpadTick(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.018);

    gain.gain.setValueAtTime(0.025, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.018);
  } catch {
    // Ignore
  }
}

function playSubBassRumble(
  startFreq: number,
  endFreq: number,
  durationSec: number,
  volume: number,
  delaySec = 0
): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + durationSec);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.012, durationSec * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.01);
  } catch {
    // Silent fallback
  }
}

export type VoiceRumbleEvent = 'start' | 'onset' | 'peak' | 'commit' | 'stop';

export function triggerVoiceRumble(
  event: VoiceRumbleEvent,
  settings: VoiceRumbleSettings,
  energy = 0.5
): void {
  const mult =
    settings.intensity === 'gentle' ? 0.65 : settings.intensity === 'strong' ? 1.45 : 1.0;

  // 1. Mobile / Hardware Haptic Vibration
  if (
    settings.hapticRumble &&
    typeof window !== 'undefined' &&
    'navigator' in window &&
    typeof navigator.vibrate === 'function'
  ) {
    try {
      if (event === 'start') {
        navigator.vibrate([Math.round(14 * mult), 26, Math.round(18 * mult)]);
      } else if (event === 'onset') {
        navigator.vibrate(Math.max(6, Math.round(11 * mult)));
      } else if (event === 'peak') {
        const clampedEnergy = Math.max(0.15, Math.min(1, energy));
        navigator.vibrate(Math.max(5, Math.round((6 + clampedEnergy * 11) * mult)));
      } else if (event === 'commit') {
        navigator.vibrate([Math.round(11 * mult), 24, Math.round(16 * mult)]);
      } else if (event === 'stop') {
        navigator.vibrate(Math.max(6, Math.round(10 * mult)));
      }
    } catch {
      // Browser may block vibrate before gesture
    }
  }

  // 2. Optional Desktop Tactile Sub-Bass Acoustic Cue
  if (settings.bassCue) {
    const baseVol = Math.min(0.16, 0.075 * mult);
    if (event === 'start') {
      playSubBassRumble(72, 94, 0.06, baseVol);
      playSubBassRumble(94, 118, 0.07, baseVol * 0.9, 0.065);
    } else if (event === 'onset') {
      playSubBassRumble(82, 52, 0.055, baseVol * 0.9);
    } else if (event === 'peak') {
      const scaled = Math.max(0.25, Math.min(1, energy));
      playSubBassRumble(74 + scaled * 18, 44, 0.048, baseVol * (0.55 + scaled * 0.65));
    } else if (event === 'commit') {
      playSubBassRumble(86, 62, 0.05, baseVol * 0.85);
      playSubBassRumble(112, 74, 0.065, baseVol, 0.06);
    } else if (event === 'stop') {
      playSubBassRumble(68, 42, 0.05, baseVol * 0.7);
    }
  }
}
