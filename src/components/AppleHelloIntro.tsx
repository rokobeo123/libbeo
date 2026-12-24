import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export function AppleHelloIntro() {
  const [done, setDone] = useState(() => {
    if (typeof window === 'undefined') return true;
    return (
      import.meta.env.VITE_DISABLE_MOTION === '1' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  });

  const rootRef = useRef<HTMLDivElement>(null);
  const blackRef = useRef<HTMLDivElement>(null);
  const blurRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dispRef = useRef<SVGFEDisplacementMapElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const subRef = useRef<HTMLSpanElement>(null);
  const hintRef = useRef<HTMLSpanElement>(null);
  const triggeredRef = useRef(false);

  useLayoutEffect(() => {
    if (done || !rootRef.current || !pathRef.current) return;

    const path = pathRef.current;
    const length = path.getTotalLength();

    const ctx = gsap.context(() => {
      gsap.set(path, {
        strokeDasharray: length,
        strokeDashoffset: length,
      });

      const tl = gsap.timeline();
      tl.to(path, {
        strokeDashoffset: 0,
        duration: 2.0,
        ease: 'sine.inOut',
      })
        .fromTo(
          subRef.current,
          { y: 8, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.65, ease: 'sine.out' },
          '-=0.55'
        )
        .fromTo(
          hintRef.current,
          { y: 6, autoAlpha: 0 },
          { y: 0, autoAlpha: 0.72, duration: 0.6, ease: 'sine.out' },
          '-=0.2'
        );
    }, rootRef);

    return () => ctx.revert();
  }, [done]);

  const startRippleReveal = (clientX: number, clientY: number) => {
    if (triggeredRef.current || !rootRef.current || !blackRef.current || !blurRef.current) return;
    triggeredRef.current = true;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const cx = clientX || vw / 2;
    const cy = clientY || vh / 2;
    const maxRadius = Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy)) * 1.15;

    const blackEl = blackRef.current;
    const canvas = canvasRef.current;
    const c2d = canvas?.getContext('2d') ?? null;
    if (canvas) {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      if (c2d) c2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const state = { radius: 0, time: 0, warp: 0 };

    const drawRipples = (mainR: number, t: number) => {
      if (!c2d) return;
      c2d.clearRect(0, 0, vw, vh);

      const crests = [
        { offset: 0, band: 26, alpha: 0.55 },
        { offset: -44, band: 18, alpha: 0.42 },
        { offset: -94, band: 14, alpha: 0.3 },
        { offset: -148, band: 10, alpha: 0.2 },
        { offset: -206, band: 8, alpha: 0.12 },
      ];

      const progressFade = Math.max(0, 1 - mainR / (maxRadius * 1.08));

      for (let rIdx = 0; rIdx < crests.length; rIdx += 1) {
        const crest = crests[rIdx];
        const r = mainR + crest.offset;
        if (r <= 6) continue;

        // Soft glowing water band
        const grad = c2d.createRadialGradient(cx, cy, Math.max(0, r - crest.band), cx, cy, r + crest.band);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        grad.addColorStop(0.5, `rgba(255, 250, 240, ${crest.alpha * 0.45 * progressFade})`);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

        c2d.beginPath();
        c2d.arc(cx, cy, r + crest.band, 0, Math.PI * 2);
        c2d.fillStyle = grad;
        c2d.fill();

        // Crisp organic water crest line
        c2d.beginPath();
        const segs = 110;
        for (let i = 0; i <= segs; i += 1) {
          const a = (i / segs) * Math.PI * 2;
          const wave =
            Math.sin(a * 5 + t * 5.2 + rIdx * 1.3) * 4.5 +
            Math.cos(a * 9 - t * 3.8 + rIdx) * 2.2;
          const rr = r + wave;
          const px = cx + Math.cos(a) * rr;
          const py = cy + Math.sin(a) * rr;
          if (i === 0) c2d.moveTo(px, py);
          else c2d.lineTo(px, py);
        }
        c2d.closePath();
        c2d.strokeStyle = `rgba(255, 252, 244, ${crest.alpha * progressFade})`;
        c2d.lineWidth = Math.max(1.2, 3.2 - rIdx * 0.45);
        c2d.stroke();
      }
    };

    const tl = gsap.timeline({
      onComplete: () => setDone(true),
    });

    tl.to(stageRef.current, {
      autoAlpha: 0,
      scale: 0.97,
      duration: 0.28,
      ease: 'sine.out',
    })
      // Water ripples open black mask directly onto the misty blur layer (already at opacity 1)
      .to(
        state,
        {
          radius: maxRadius,
          time: 4.8,
          duration: 1.55,
          ease: 'power2.out',
          onUpdate: () => {
            const inner = Math.max(0, state.radius - 46);
            const outer = state.radius + 18;
            blackEl.style.maskImage = `radial-gradient(circle at ${cx}px ${cy}px, transparent ${inner}px, rgba(0,0,0,0.45) ${state.radius}px, #000 ${outer}px)`;
            blackEl.style.webkitMaskImage = `radial-gradient(circle at ${cx}px ${cy}px, transparent ${inner}px, rgba(0,0,0,0.45) ${state.radius}px, #000 ${outer}px)`;
            drawRipples(state.radius, state.time);
          },
          onComplete: () => {
            if (c2d) c2d.clearRect(0, 0, vw, vh);
          },
        },
        0
      )
      .set(blackEl, { autoAlpha: 0 })
      .to({}, { duration: 0.25 })
      // Mist clears into crisp Home — trigger music right as Home appears
      .to(blurRef.current, {
        autoAlpha: 0,
        duration: 0.75,
        ease: 'power2.out',
        onStart: () => {
          window.dispatchEvent(new CustomEvent('lib:start-music'));
        },
      });
  };

  if (done) return null;

  return (
    <div
      ref={rootRef}
      className="apple-hello-overlay"
      onClick={(e) => startRippleReveal(e.clientX, e.clientY)}
      role="button"
      tabIndex={0}
      aria-label="Chạm để bắt đầu"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
          startRippleReveal(window.innerWidth / 2, window.innerHeight / 2);
        }
      }}
    >
      <svg className="apple-hello-filter-defs" aria-hidden="true">
        <defs>
          <filter id="water-ripple-disp" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.013" numOctaves="1" seed="3" result="noise" />
            <feDisplacementMap
              ref={dispRef}
              in="SourceGraphic"
              in2="noise"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <div ref={blurRef} className="apple-hello-blur" aria-hidden="true" />
      <div ref={blackRef} className="apple-hello-black" aria-hidden="true" />
      <canvas ref={canvasRef} className="apple-hello-ripple-canvas" aria-hidden="true" />

      <div ref={stageRef} className="apple-hello-stage">
        <svg
          className="apple-hello-svg"
          viewBox="0 0 446 180"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="appleHelloGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f8efd9" />
              <stop offset="55%" stopColor="#e8b86d" />
              <stop offset="100%" stopColor="#fff3dc" />
            </linearGradient>
          </defs>
          <path
            ref={pathRef}
            d="M 42 138 C 78 120, 110 62, 96 34 C 82 14, 66 42, 70 146 C 74 114, 104 92, 118 102 C 130 110, 118 144, 138 144 C 156 144, 178 118, 172 100 C 166 86, 144 96, 146 122 C 148 146, 174 150, 194 134 C 218 114, 242 56, 228 34 C 216 18, 202 44, 206 142 C 208 152, 226 150, 242 134 C 266 114, 290 56, 276 34 C 264 18, 250 44, 254 142 C 256 152, 276 150, 296 132 C 314 114, 344 96, 354 112 C 364 128, 346 152, 324 148 C 304 144, 304 112, 324 100 C 340 90, 356 106, 362 122 C 368 134, 386 128, 404 114"
            stroke="url(#appleHelloGrad)"
            strokeWidth="7.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span ref={subRef} className="apple-hello-sub micro">
          LIBRERIA PROJECT · MÙA 8
        </span>
        <span ref={hintRef} className="apple-hello-hint micro">
          CHẠM VÀO MÀN HÌNH ĐỂ BẮT ĐẦU
          <span className="apple-hello-desktop-note">Xem bằng máy tính để có trải nghiệm tốt hơn</span>
        </span>
      </div>
    </div>
  );
}
