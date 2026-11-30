import { useEffect, useState } from 'react';

export default function Preloader({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let frame = 0;
    const start = performance.now();
    const duration = 1250;

    const tick = (now) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          setExiting(true);
          setTimeout(() => {
            setHidden(true);
            onComplete?.();
          }, 680);
        }, 180);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [onComplete]);

  if (hidden) return null;

  return (
    <div className={`glitch-loader ${exiting ? 'is-exiting' : ''}`} aria-hidden="true">
      <div
        className="font-geist font-bold text-white leading-none tracking-tighter select-none"
        style={{ fontSize: 'clamp(4.5rem, 14vw, 12rem)' }}
      >
        {String(progress).padStart(3, '0')}
      </div>

      <div className="my-auto max-w-5xl mx-auto text-center px-2">
        <p className="text-xl sm:text-3xl md:text-5xl font-bold uppercase tracking-[0.14em] leading-snug text-gray-200">
          THE{' '}
          <span className="text-[#ff2a3b] drop-shadow-[0_0_18px_rgba(255,42,59,0.75)]">
            DEVELOPER
          </span>{' '}
          WHO TURNS{' '}
          <span className="text-[#ff2a3b] drop-shadow-[0_0_18px_rgba(255,42,59,0.75)]">
            IDEAS
          </span>{' '}
          INTO{' '}
          <span className="text-[#ff2a3b] drop-shadow-[0_0_18px_rgba(255,42,59,0.75)]">
            SOFTWARE
          </span>
        </p>
      </div>

      <div className="flex items-center justify-between text-xs font-mono uppercase tracking-[0.25em] text-gray-500">
        <span>ASWIN.DEV</span>
        <span>INITIALIZING EXPERIENCE</span>
      </div>
    </div>
  );
}
