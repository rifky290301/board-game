"use client";

import { useSyncExternalStore } from "react";
import { savedMuted } from "@/lib/storage";
import { RATE, render, SOUND_NAMES, type SoundName } from "./synth";

export type { SoundName };

export interface Cue {
  sound: SoundName;
  /** Seconds from now. */
  at?: number;
  /** 1 is the usual loudness. */
  volume?: number;
}

const VOLUME = 0.8;
/** A sound that is later than this no longer belongs to what is on the screen. */
const LATE_MS = 600;

class SoundPlayer {
  private context: AudioContext | null = null;
  /** Everything passes through this. It is replaced to cut off what is still playing. */
  private output: GainNode | null = null;
  private buffers = new Map<SoundName, AudioBuffer[]>();
  private played = 0;
  /** What to play as soon as the audio has started. */
  private waiting: { cues: Cue[]; until: number } | null = null;
  private listeners = new Set<() => void>();

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };
  readonly isOn = () => !savedMuted.get();

  setOn(on: boolean) {
    savedMuted.set(!on);
    for (const listener of this.listeners) listener();
    if (on) {
      void this.wake().then(() => this.play([{ sound: "card" }]));
    } else {
      this.output?.disconnect();
      this.output = null;
      void this.context?.suspend();
    }
  }

  /**
   * Starts the audio, which browsers allow only while the player clicks or types. Phones
   * can also stop it at any time, for a call for example, so every click tries again.
   */
  readonly wake = async () => {
    if (!this.isOn()) return;
    if (!this.context) {
      this.context = new AudioContext();
      this.prepare();
    }
    try {
      if (this.context.state !== "running") await this.context.resume();
    } catch {
      // Not allowed yet: the next click tries again.
    }
    const { waiting } = this;
    this.waiting = null;
    if (waiting && performance.now() < waiting.until) this.play(waiting.cues);
  };

  play(cues: Cue[]) {
    const { context } = this;
    if (!this.isOn() || !context) return;
    if (context.state !== "running") {
      // The click that starts the audio can cause a sound before the audio is ready.
      // Only the last one waits, or they would all play at once.
      this.waiting = { cues, until: performance.now() + LATE_MS };
      return;
    }
    if (!this.output) {
      this.output = new GainNode(context, { gain: VOLUME });
      // Keeps sounds that overlap from distorting.
      this.output.connect(new DynamicsCompressorNode(context)).connect(context.destination);
    }
    for (const { sound, at = 0, volume = 1 } of cues) {
      const takes = this.load(context, sound);
      const buffer = takes[this.played++ % takes.length]!;
      const source = new AudioBufferSourceNode(context, { buffer });
      source.connect(new GainNode(context, { gain: volume })).connect(this.output);
      source.start(context.currentTime + at);
    }
  }

  /** Makes the sounds one by one, so that the page does not stutter. */
  private prepare() {
    const name = SOUND_NAMES.find((sound) => !this.buffers.has(sound));
    if (!name || !this.context) return;
    this.load(this.context, name);
    setTimeout(() => this.prepare(), 20);
  }

  private load(context: AudioContext, name: SoundName): AudioBuffer[] {
    let takes = this.buffers.get(name);
    if (!takes) {
      takes = render(name).map((wave) => {
        const buffer = context.createBuffer(1, wave.length, RATE);
        buffer.copyToChannel(wave, 0);
        return buffer;
      });
      this.buffers.set(name, takes);
    }
    return takes;
  }
}

export const sounds = new SoundPlayer();

/** Whether this player wants to hear the game. Remembered on this device. */
export function useSoundOn(): boolean {
  return useSyncExternalStore(sounds.subscribe, sounds.isOn, () => true);
}
