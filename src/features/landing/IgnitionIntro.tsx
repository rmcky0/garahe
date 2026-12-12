import { useEffect, useRef, useState } from 'react';
import { Power, Volume2, VolumeX, X } from 'lucide-react';

interface IgnitionIntroProps {
  onComplete: () => void;
}

type IntroPhase = 'idle' | 'revving' | 'opening';

const SPEED_BAR_COUNT = 18;
const TARGET_SPEED = 350;
const REV_DURATION_MS = 1850;
const OPEN_DURATION_MS = 480;

const CORNER_LINES = [
  // Top-left streaks
  { corner: 'top-left', top: '8%', left: '-6%', width: '28vw', angle: 24, delay: 0, dur: 440 },
  { corner: 'top-left', top: '16%', left: '-10%', width: '22vw', angle: 28, delay: 140, dur: 380 },
  { corner: 'top-left', top: '24%', left: '-8%', width: '18vw', angle: 20, delay: 260, dur: 500 },
  // Top-right streaks
  { corner: 'top-right', top: '9%', right: '-6%', width: '28vw', angle: -24, delay: 60, dur: 420 },
  { corner: 'top-right', top: '17%', right: '-10%', width: '22vw', angle: -28, delay: 200, dur: 360 },
  { corner: 'top-right', top: '25%', right: '-8%', width: '18vw', angle: -20, delay: 320, dur: 480 },
  // Bottom-left streaks
  { corner: 'bottom-left', bottom: '10%', left: '-6%', width: '28vw', angle: -24, delay: 90, dur: 410 },
  { corner: 'bottom-left', bottom: '18%', left: '-10%', width: '22vw', angle: -28, delay: 230, dur: 370 },
  { corner: 'bottom-left', bottom: '26%', left: '-8%', width: '18vw', angle: -20, delay: 340, dur: 470 },
  // Bottom-right streaks
  { corner: 'bottom-right', bottom: '9%', right: '-6%', width: '28vw', angle: 24, delay: 40, dur: 430 },
  { corner: 'bottom-right', bottom: '17%', right: '-10%', width: '22vw', angle: 28, delay: 170, dur: 390 },
  { corner: 'bottom-right', bottom: '25%', right: '-8%', width: '18vw', angle: 20, delay: 290, dur: 490 },
] as const;

/** Synthesizes a sports-car-style start, rising rev, gear shift, and coast-down tail. */
function playEngineRevSound(): () => void {
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return () => {};

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.exponentialRampToValueAtTime(0.28, now + 0.14);
    masterGain.gain.setValueAtTime(0.3, now + 1.4);
    masterGain.gain.exponentialRampToValueAtTime(0.16, now + 1.7); // brief gear-change drop
    masterGain.gain.exponentialRampToValueAtTime(0.27, now + 2.45);
    masterGain.gain.exponentialRampToValueAtTime(0.13, now + 2.75);
    masterGain.gain.exponentialRampToValueAtTime(0.001, now + 3.45);
    masterGain.connect(ctx.destination);

    // Let the exhaust harmonics cut through at high RPM, then warm the tone as it coasts.
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 2.2;
    filter.frequency.setValueAtTime(300, now);
    filter.frequency.exponentialRampToValueAtTime(720, now + 0.25);
    filter.frequency.exponentialRampToValueAtTime(520, now + 0.45);
    filter.frequency.exponentialRampToValueAtTime(4200, now + 1.4);
    filter.frequency.exponentialRampToValueAtTime(1800, now + 1.7);
    filter.frequency.exponentialRampToValueAtTime(5600, now + 2.45);
    filter.frequency.exponentialRampToValueAtTime(1100, now + 2.75);
    filter.frequency.exponentialRampToValueAtTime(240, now + 3.45);
    filter.connect(masterGain);

    // The short RPM dip gives the rev a distinct shift before it surges again.
    const oscMain = ctx.createOscillator();
    oscMain.type = 'sawtooth';
    oscMain.frequency.setValueAtTime(50, now);
    oscMain.frequency.exponentialRampToValueAtTime(100, now + 0.22);
    oscMain.frequency.exponentialRampToValueAtTime(75, now + 0.44);
    oscMain.frequency.exponentialRampToValueAtTime(340, now + 1.4);
    oscMain.frequency.exponentialRampToValueAtTime(250, now + 1.7);
    oscMain.frequency.exponentialRampToValueAtTime(420, now + 2.45);
    oscMain.frequency.exponentialRampToValueAtTime(190, now + 2.75);
    oscMain.frequency.exponentialRampToValueAtTime(58, now + 3.45);
    oscMain.connect(filter);

    // A restrained detuned harmonic adds a sharper, higher-performance exhaust edge.
    const oscHarmonic = ctx.createOscillator();
    oscHarmonic.type = 'sawtooth';
    oscHarmonic.frequency.setValueAtTime(75, now);
    oscHarmonic.frequency.exponentialRampToValueAtTime(150, now + 0.22);
    oscHarmonic.frequency.exponentialRampToValueAtTime(112, now + 0.44);
    oscHarmonic.frequency.exponentialRampToValueAtTime(510, now + 1.4);
    oscHarmonic.frequency.exponentialRampToValueAtTime(375, now + 1.7);
    oscHarmonic.frequency.exponentialRampToValueAtTime(630, now + 2.45);
    oscHarmonic.frequency.exponentialRampToValueAtTime(285, now + 2.75);
    oscHarmonic.frequency.exponentialRampToValueAtTime(87, now + 3.45);
    const harmonicGain = ctx.createGain();
    harmonicGain.gain.value = 0.2;
    oscHarmonic.connect(harmonicGain);
    harmonicGain.connect(filter);

    // Keep a soft low-frequency layer under the brighter rev.
    const oscSub = ctx.createOscillator();
    oscSub.type = 'sine';
    oscSub.frequency.setValueAtTime(30, now);
    oscSub.frequency.exponentialRampToValueAtTime(44, now + 0.22);
    oscSub.frequency.exponentialRampToValueAtTime(38, now + 0.44);
    oscSub.frequency.exponentialRampToValueAtTime(90, now + 1.4);
    oscSub.frequency.exponentialRampToValueAtTime(66, now + 1.7);
    oscSub.frequency.exponentialRampToValueAtTime(110, now + 2.45);
    oscSub.frequency.exponentialRampToValueAtTime(50, now + 2.75);
    oscSub.frequency.exponentialRampToValueAtTime(30, now + 3.45);
    const subGain = ctx.createGain();
    subGain.gain.value = 0.22;
    oscSub.connect(subGain);
    subGain.connect(masterGain);

    // Filtered air/exhaust rush noise
    const bufferSize = Math.floor(ctx.sampleRate * 3.5);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(480, now);
    noiseFilter.frequency.exponentialRampToValueAtTime(1900, now + 1.4);
    noiseFilter.frequency.exponentialRampToValueAtTime(900, now + 1.7);
    noiseFilter.frequency.exponentialRampToValueAtTime(2400, now + 2.45);
    noiseFilter.frequency.exponentialRampToValueAtTime(500, now + 2.75);
    noiseFilter.frequency.exponentialRampToValueAtTime(300, now + 3.4);
    noiseFilter.Q.value = 1.8;
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.008, now);
    noiseGain.gain.linearRampToValueAtTime(0.07, now + 1.4);
    noiseGain.gain.linearRampToValueAtTime(0.035, now + 1.7);
    noiseGain.gain.linearRampToValueAtTime(0.08, now + 2.45);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 3.4);
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(masterGain);

    oscMain.start(now);
    oscHarmonic.start(now);
    oscSub.start(now);
    noise.start(now);

    oscMain.stop(now + 3.5);
    oscHarmonic.stop(now + 3.5);
    oscSub.stop(now + 3.5);
    noise.stop(now + 3.5);

    const cleanupTimer = window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 3650);

    return () => {
      window.clearTimeout(cleanupTimer);
      void ctx.close().catch(() => {});
    };
  } catch {
    return () => {};
  }
}

export function IgnitionIntro({ onComplete }: IgnitionIntroProps) {
  const [phase, setPhase] = useState<IntroPhase>('idle');
  const [progress, setProgress] = useState(0);
  const [muted, setMuted] = useState(false);
  const rafRef = useRef<number | null>(null);
  const stopAudioRef = useRef<(() => void) | null>(null);
  const openTimerRef = useRef<number | null>(null);

  // Only cancel animation timers on unmount so the rev tail keeps playing over the landing page
  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (openTimerRef.current !== null) window.clearTimeout(openTimerRef.current);
    };
  }, []);

  const handleStart = () => {
    if (phase !== 'idle') return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (!muted) stopAudioRef.current = playEngineRevSound();
      onComplete();
      return;
    }

    setPhase('revving');
    if (!muted) {
      stopAudioRef.current = playEngineRevSound();
    }

    const startTime = performance.now();
    const tick = (now: number) => {
      const elapsed = now - startTime;
      const raw = Math.min(1, elapsed / REV_DURATION_MS);
      const eased =
        raw < 0.2
          ? (raw / 0.2) * 0.14
          : 0.14 + Math.pow((raw - 0.2) / 0.8, 1.55) * 0.86;
      setProgress(Math.min(1, eased));

      if (raw < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setPhase('opening');
        openTimerRef.current = window.setTimeout(onComplete, OPEN_DURATION_MS);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  const handleToggleMute = (event: React.MouseEvent) => {
    event.stopPropagation();
    setMuted((prev) => {
      const next = !prev;
      if (next) {
        stopAudioRef.current?.();
        stopAudioRef.current = null;
      }
      return next;
    });
  };

  const handleSkip = (event: React.MouseEvent) => {
    event.stopPropagation();
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    if (openTimerRef.current !== null) window.clearTimeout(openTimerRef.current);
    stopAudioRef.current?.();
    onComplete();
  };

  const speed = Math.round(progress * TARGET_SPEED);
  const litBars = Math.round(progress * SPEED_BAR_COUNT);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Start Garahe ignition"
      onClick={phase === 'idle' ? handleStart : undefined}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#10241B] px-5 py-6 text-white transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        phase === 'idle' ? 'cursor-pointer' : 'cursor-default'
      } ${phase === 'opening' ? 'pointer-events-none scale-110 opacity-0' : 'scale-100 opacity-100'}`}
    >
      {/* Dynamic Ambient Spotlight */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          background:
            phase === 'revving' || phase === 'opening'
              ? `radial-gradient(circle at 50% 50%, rgba(111,209,153,${0.12 + progress * 0.26}), transparent 55%), radial-gradient(circle at 50% 50%, rgba(216,138,53,${progress * 0.28}), transparent 72%)`
              : 'radial-gradient(circle at 50% 50%, rgba(36,76,58,0.75), transparent 62%)',
        }}
        aria-hidden="true"
      />

      {/* Corner Speed Lines */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-300"
        style={{ opacity: phase === 'idle' ? 0 : Math.min(1, 0.25 + progress * 0.85) }}
        aria-hidden="true"
      >
        {CORNER_LINES.map((line, index) => {
          const dynamicDuration = Math.max(150, Math.round(line.dur * (1.25 - progress * 0.75)));
          const positionStyle: React.CSSProperties = {
            width: line.width,
            transform: `rotate(${line.angle}deg)`,
            ...('top' in line ? { top: line.top } : { bottom: line.bottom }),
            ...('left' in line ? { left: line.left } : { right: line.right }),
          };

          return (
            <div key={index} style={positionStyle} className="absolute h-[2px] overflow-hidden">
              <span
                className="garahe-speed-line block h-full w-full rounded-full bg-gradient-to-r from-transparent via-[#F2DCAA] to-transparent"
                style={
                  {
                    '--streak-duration': `${dynamicDuration}ms`,
                    '--streak-delay': `${line.delay}ms`,
                  } as React.CSSProperties
                }
              />
            </div>
          );
        })}
      </div>

      {/* Top-Right Icon-Only Controls (Mute + Skip) */}
      <div className="absolute right-5 top-5 z-20 flex items-center gap-2 sm:right-7 sm:top-7">
        <button
          type="button"
          onClick={handleToggleMute}
          aria-label={muted ? 'Unmute engine sound' : 'Mute engine sound'}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white/85 backdrop-blur-md transition hover:bg-white/20 active:scale-95"
        >
          {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </button>

        <button
          type="button"
          onClick={handleSkip}
          aria-label="Skip intro"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white/85 backdrop-blur-md transition hover:bg-white/20 active:scale-95"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Center Stage: Oversized Power Button OR Speedometer + Bars */}
      <div className="relative z-10 flex w-full max-w-lg flex-col items-center justify-center text-center">
        {phase === 'idle' ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleStart();
            }}
            aria-label="Start engine and enter Garahe"
            className="group relative flex h-52 w-52 items-center justify-center rounded-full border border-white/30 bg-gradient-to-b from-[#2B5D47] to-[#142D21] text-white shadow-[0_32px_80px_-18px_rgba(0,0,0,0.9),inset_0_2px_3px_rgba(255,255,255,0.38)] transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#D8C393]/60 sm:h-60 sm:w-60"
          >
            {/* Pulsing Outer Halos */}
            <span
              className="garahe-power-ring pointer-events-none absolute -inset-5 rounded-full border-2 border-[#D8C393]/50"
              aria-hidden="true"
            />
            <span
              className="garahe-power-ring pointer-events-none absolute -inset-11 rounded-full border border-[#D8C393]/25"
              style={{ animationDelay: '0.6s' }}
              aria-hidden="true"
            />
            <span
              className="pointer-events-none absolute inset-3.5 rounded-full border border-white/15 bg-black/25 shadow-inner"
              aria-hidden="true"
            />

            <Power
              className="relative z-10 h-20 w-20 text-[#F2DCAA] drop-shadow-[0_0_22px_rgba(242,220,170,0.7)] transition-transform duration-200 group-hover:scale-110 sm:h-24 sm:w-24"
              strokeWidth={2.2}
              aria-hidden="true"
            />
          </button>
        ) : (
          <div className="w-full space-y-8">
            {/* Pure Numeric Speed Readout */}
            <div className="flex items-center justify-center">
              <span className="garahe-sport-title tabular-nums text-[clamp(6rem,22vw,9.5rem)] font-black italic leading-none tracking-[-0.04em] text-white drop-shadow-[0_12px_32px_rgba(0,0,0,0.55)]">
                {speed}
              </span>
            </div>

            {/* Rising Segmented Speed / RPM Bars */}
            <div
              className="mx-auto flex h-18 w-full max-w-md items-end justify-center gap-1.5 px-2 sm:h-24 sm:gap-2"
              aria-hidden="true"
            >
              {Array.from({ length: SPEED_BAR_COUNT }, (_, idx) => {
                const isLit = idx < litBars;
                const heightPercent = 28 + Math.round(((idx + 1) / SPEED_BAR_COUNT) * 72);
                const barColor =
                  idx >= SPEED_BAR_COUNT - 4
                    ? 'bg-[#E8746E] shadow-[0_0_16px_rgba(232,116,110,0.75)]'
                    : idx >= SPEED_BAR_COUNT - 8
                      ? 'bg-[#F0B654] shadow-[0_0_14px_rgba(240,182,84,0.65)]'
                      : 'bg-[#6FD199] shadow-[0_0_14px_rgba(111,209,153,0.65)]';

                return (
                  <span
                    key={idx}
                    style={{ height: `${heightPercent}%` }}
                    className={`flex-1 rounded-full transition-all duration-100 ${
                      isLit ? barColor : 'bg-white/12'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}