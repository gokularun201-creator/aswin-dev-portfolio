import { useEffect, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const WORDS = [
  { text: 'THE', red: false },
  { text: 'DEVELOPER', red: true },
  { text: 'WHO', red: false },
  { text: 'TURNS', red: false },
  { text: 'IDEAS', red: true },
  { text: 'INTO', red: false },
  { text: 'SOFTWARE', red: true },
];

const TENS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const ONES = [9, 8, 7, 6, 5, 4, 3, 2, 1, 0];

function Statement({ progress, isFrag = false }) {
  return (
    <p
      className="text-xl sm:text-3xl md:text-5xl font-bold uppercase tracking-[0.14em] leading-snug text-gray-200 text-center max-w-5xl mx-auto px-2"
      style={!isFrag ? { filter: `blur(${(1 - progress) * 6}px)` } : undefined}
    >
      {WORDS.map((w, idx) => {
        const wordOpacity = isFrag
          ? 1
          : Math.max(0, Math.min(1, (progress - (idx / WORDS.length) * 0.7) * 3));
        return (
          <span
            key={w.text}
            className={`glitch-loader__word inline-block mx-[0.22em] ${
              w.red ? 'glitch-loader__word--red' : ''
            }`}
            style={{ opacity: wordOpacity }}
          >
            {w.text}
          </span>
        );
      })}
    </p>
  );
}

export default function Preloader({ onComplete }) {
  const [pct, setPct] = useState(0);
  const [revealing, setRevealing] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    document.body.style.overflow = 'hidden';

    let target = 25;
    const bump = (v) => {
      target = Math.max(target, v);
    };

    // Track readiness: fonts, profile image, hero bg, window load
    document.fonts?.ready.then(() => bump(55));
    const img1 = new Image();
    img1.onload = img1.onerror = () => bump(75);
    img1.src = '/media/profile.jpg';

    const img2 = new Image();
    img2.onload = img2.onerror = () => bump(90);
    img2.src = '/assets/hero-red-bg.jpg';

    if (document.readyState === 'complete') {
      bump(100);
    } else {
      window.addEventListener('load', () => bump(100), { once: true });
    }

    const fallback = setTimeout(() => bump(100), 1600);

    let curr = 0;
    let lastTime = performance.now();
    let animId = 0;
    let finished = false;

    const tick = (now) => {
      const dt = Math.min(50, now - lastTime);
      lastTime = now;

      if (curr < target) {
        curr = Math.min(target, curr + Math.max(0.15, (target - curr) * 0.006 * dt));
      }
      const rounded = Math.min(100, Math.round(curr));
      setPct(rounded);

      if (rounded >= 100 && !finished) {
        finished = true;
        setTimeout(() => {
          setRevealing(true);
          onComplete?.();
        }, 500);
        setTimeout(() => {
          document.body.style.overflow = '';
          setHidden(true);
          setTimeout(() => ScrollTrigger.refresh(), 100);
        }, 1500);
        return;
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    return () => {
      clearTimeout(fallback);
      cancelAnimationFrame(animId);
      document.body.style.overflow = '';
    };
  }, [onComplete]);

  if (hidden) return null;

  const progress = pct / 100;
  const tens = Math.floor(pct / 10);
  const ones = pct % 10;

  return (
    <div
      className={`glitch-loader ${revealing ? 'is-revealing' : ''}`}
      aria-hidden="true"
    >
      <div className="glitch-loader__veil" />

      <div className="glitch-loader__inner">
        {/* Top-left counter */}
        <div className="glitch-loader__count">
          {pct < 100 ? (
            <>
              <span className="glitch-loader__digit-strip">
                <span
                  className="glitch-loader__digit-col"
                  style={{ transform: `translateY(${-tens}em)` }}
                >
                  {TENS.map((n) => (
                    <span key={n}>{n}</span>
                  ))}
                </span>
              </span>
              <span className="glitch-loader__digit-strip">
                <span
                  className="glitch-loader__digit-col"
                  style={{ transform: `translateY(${-(9 - ones)}em)` }}
                >
                  {ONES.map((n) => (
                    <span key={n}>{n}</span>
                  ))}
                </span>
              </span>
            </>
          ) : (
            <span className="glitch-loader__final">100</span>
          )}
        </div>

        {/* Center statement + 5 horizontal glitch slices */}
        <div className="glitch-loader__statement-wrap">
          <div className="glitch-loader__statement">
            <Statement progress={progress} />
          </div>

          {[0, 1, 2, 3, 4].map((slice) => (
            <div key={slice} className={`glitch-loader__frag glitch-loader__frag--${slice}`}>
              <Statement progress={1} isFrag />
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between text-xs font-mono uppercase tracking-[0.25em] text-gray-500">
          <span>GOKUL R.DEV</span>
          <span>INITIALIZING EXPERIENCE</span>
        </div>
      </div>
    </div>
  );
}
