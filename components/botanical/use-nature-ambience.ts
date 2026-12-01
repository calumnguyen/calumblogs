'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { DemoVariant } from '@/components/theme/variant-provider';

interface AudioNodes {
  ctx: AudioContext;
  masterGain: GainNode;
  filter: BiquadFilterNode;
  lfo: OscillatorNode;
  source: AudioBufferSourceNode;
}

/**
 * Generates procedural pink-noise canopy breeze / soft nocturnal rain via Web Audio API.
 * Strictly off by default; initializes only on user interaction and adapts tone to theme.
 */
export function useNatureAmbience(variant: DemoVariant): {
  playing: boolean;
  toggle: () => void;
} {
  const [playing, setPlaying] = useState(false);
  const nodesRef = useRef<AudioNodes | null>(null);

  const targetFreq = variant === 'midnight' ? 420 : 640;

  useEffect(() => {
    const nodes = nodesRef.current;
    if (!nodes) return;
    const now = nodes.ctx.currentTime;
    nodes.filter.frequency.setTargetAtTime(targetFreq, now, 0.35);
  }, [targetFreq]);

  useEffect(() => {
    return () => {
      const nodes = nodesRef.current;
      if (!nodes) return;
      try {
        nodes.source.stop();
        nodes.lfo.stop();
      } catch {
        // Ignore already-stopped audio nodes on teardown
      }
      void nodes.ctx.close();
      nodesRef.current = null;
    };
  }, []);

  const ensureNodes = useCallback((): AudioNodes | null => {
    if (nodesRef.current) return nodesRef.current;
    const AudioCtx = window.AudioContext;
    if (typeof AudioCtx === 'undefined') return null;

    const ctx = new AudioCtx();
    const bufferSize = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Paul Kellet pink-noise approximation for warm organic wind/rain texture
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < bufferSize; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = targetFreq;
    filter.Q.value = 0.7;

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.08;

    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 140;

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    source.connect(filter);
    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    source.start();
    lfo.start();

    const created: AudioNodes = { ctx, masterGain, filter, lfo, source };
    nodesRef.current = created;
    return created;
  }, [targetFreq]);

  const toggle = useCallback((): void => {
    const nodes = ensureNodes();
    if (!nodes) return;

    const now = nodes.ctx.currentTime;
    if (playing) {
      nodes.masterGain.gain.cancelScheduledValues(now);
      nodes.masterGain.gain.setValueAtTime(nodes.masterGain.gain.value, now);
      nodes.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.6);
      setPlaying(false);
    } else {
      void nodes.ctx.resume();
      nodes.masterGain.gain.cancelScheduledValues(now);
      nodes.masterGain.gain.setValueAtTime(
        Math.max(0.0001, nodes.masterGain.gain.value),
        now,
      );
      nodes.masterGain.gain.linearRampToValueAtTime(0.28, now + 1.0);
      setPlaying(true);
    }
  }, [ensureNodes, playing]);

  return { playing, toggle };
}
