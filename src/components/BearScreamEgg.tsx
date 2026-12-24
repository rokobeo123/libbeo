import { useEffect, useRef, useState } from 'react';

type EggPhase = 'idle' | 'bait' | 'chaos';

export function BearScreamEgg() {
  const [phase, setPhase] = useState<EggPhase>('idle');
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);
  const baitTimerRef = useRef<number | null>(null);

  const stopAll = () => {
    if (baitTimerRef.current !== null) {
      window.clearTimeout(baitTimerRef.current);
      baitTimerRef.current = null;
    }
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  };

  const playQuietTick = (ctx: AudioContext, delaySec: number) => {
    const t = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(920, t);
    g.gain.setValueAtTime(0.03, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.07);
  };

  const triggerBurst = (ctx: AudioContext) => {
    const now = ctx.currentTime;
    const dur = 1.4;

    const shaper = ctx.createWaveShaper();
    const curve = new Float32Array(256);
    for (let i = 0; i < 256; i += 1) {
      const x = (i * 2) / 256 - 1;
      curve[i] = ((Math.PI + 120) * x) / (Math.PI + 120 * Math.abs(x));
    }
    shaper.curve = curve;

    const harshBoost = ctx.createBiquadFilter();
    harshBoost.type = 'highshelf';
    harshBoost.frequency.setValueAtTime(2200, now);
    harshBoost.gain.setValueAtTime(14, now);

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.1, now);
    master.gain.exponentialRampToValueAtTime(1.0, now + 0.02);
    master.gain.setValueAtTime(1.0, now + dur - 0.1);
    master.gain.exponentialRampToValueAtTime(0.2, now + dur);

    shaper.connect(harshBoost);
    harshBoost.connect(master);
    master.connect(ctx.destination);

    const boom = ctx.createOscillator();
    const boomGain = ctx.createGain();
    boom.type = 'sawtooth';
    boom.frequency.setValueAtTime(195, now);
    boom.frequency.exponentialRampToValueAtTime(36, now + 0.5);
    boomGain.gain.setValueAtTime(1.0, now);
    boomGain.gain.exponentialRampToValueAtTime(0.25, now + 0.65);
    boom.connect(boomGain);
    boomGain.connect(shaper);
    boom.start(now);
    boom.stop(now + 0.68);

    const subDrone = ctx.createOscillator();
    const subGain = ctx.createGain();
    subDrone.type = 'sawtooth';
    subDrone.frequency.setValueAtTime(62, now);
    subDrone.frequency.exponentialRampToValueAtTime(42, now + dur);
    subGain.gain.setValueAtTime(0.85, now);
    subDrone.connect(subGain);
    subGain.connect(shaper);
    subDrone.start(now);
    subDrone.stop(now + dur);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(48, now);
    lfoGain.gain.setValueAtTime(210, now);
    lfo.connect(lfoGain);
    lfo.start(now);
    lfo.stop(now + dur);

    [2200, 2850, 3600, 4400].forEach((baseF, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sawtooth' : 'square';
      osc.frequency.setValueAtTime(baseF, now);
      osc.frequency.exponentialRampToValueAtTime(baseF * 1.55, now + 0.2);
      osc.frequency.exponentialRampToValueAtTime(baseF * 0.95, now + 0.65);
      osc.frequency.exponentialRampToValueAtTime(baseF * 1.65, now + 1.05);
      osc.frequency.exponentialRampToValueAtTime(baseF * 1.1, now + dur);
      lfoGain.connect(osc.frequency);
      osc.connect(shaper);
      osc.start(now);
      osc.stop(now + dur);
    });

    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(4200, now);
    filter.Q.setValueAtTime(1.5, now);
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.75, now);
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(shaper);
    noise.start(now);
    noise.stop(now + dur);
  };

  const handleStart = () => {
    stopAll();
    window.dispatchEvent(new CustomEvent('lib:pause-music'));
    setPhase('bait');

    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) {
        const ctx = new Ctx();
        audioCtxRef.current = ctx;
        // Subtle quiet ticks while user focuses on the center dot
        playQuietTick(ctx, 0.2);
        playQuietTick(ctx, 0.95);
        playQuietTick(ctx, 1.7);
      }
    } catch {
      // Ignore audio errors
    }

    // Sudden explosion after 2.25s of quiet focus
    baitTimerRef.current = window.setTimeout(() => {
      setPhase('chaos');
      if (audioCtxRef.current) {
        triggerBurst(audioCtxRef.current);
        timerRef.current = window.setInterval(() => {
          if (audioCtxRef.current) {
            triggerBurst(audioCtxRef.current);
          }
        }, 1250);
      }
    }, 2250);
  };

  useEffect(() => {
    return () => {
      stopAll();
    };
  }, []);

  return (
    <>
      <button type="button" className="bear-egg-trigger micro" onClick={handleStart}>
        Rảnh tay hay bấm~~
      </button>

      {phase === 'bait' && (
        <div className="bear-bait-screen" role="dialog" aria-modal="true" aria-label="Đang mở bất ngờ">
          <div className="bear-bait-dot" aria-hidden="true" />
          <p className="bear-bait-label micro">NHÌN KỸ VÀO CHẤM TRÒN</p>
        </div>
      )}

      {phase === 'chaos' && (
        <div className="bear-chaos-screen" role="dialog" aria-modal="true" aria-label="Bất ngờ từ nhà Gấu">
          <img className="bear-chaos-face bear-chaos-ghost-a" src="/images/merry-bear.jpg" alt="" aria-hidden="true" />
          <img className="bear-chaos-face bear-chaos-ghost-b" src="/images/merry-bear.jpg" alt="" aria-hidden="true" />
          <img className="bear-chaos-face" src="/images/merry-bear.jpg" alt="Gấu Lib Béo" />
          <div className="bear-chaos-text">MERRY CHRISTMAS Nhé!!</div>
        </div>
      )}
    </>
  );
}
