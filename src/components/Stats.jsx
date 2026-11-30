import { useEffect, useRef, useState } from 'react';
import { STATS } from '../data/portfolioData';

export default function Stats() {
  const sectionRef = useRef(null);
  const [counts, setCounts] = useState(STATS.map(() => 0));
  const animatedRef = useRef(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !animatedRef.current) {
          animatedRef.current = true;
          const start = performance.now();
          const duration = 1200;

          const tick = (now) => {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            setCounts(STATS.map((s) => Math.round(s.value * eased)));
            if (t < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="stats"
      ref={sectionRef}
      className="relative z-10 py-20 md:py-28 px-4 md:px-10 lg:px-16 border-t border-white/5"
    >
      <div className="red-halo max-w-7xl mx-auto">
        <div className="stat-panel glass glass-panel-card rounded-3xl overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/20">
            {STATS.map((stat, idx) => (
              <div
                key={stat.label}
                data-value={stat.value}
                className="px-8 py-10 md:py-14 flex flex-col items-center text-center"
              >
                <div className="text-5xl sm:text-6xl md:text-7xl font-black text-white tracking-tight">
                  {counts[idx]}
                  <span className="text-[#ff2a3b]">{stat.suffix}</span>
                </div>
                <div className="w-12 h-1 bg-[#a31515] rounded-full my-4" />
                <p className="text-xs sm:text-sm uppercase tracking-[0.16em] text-gray-300 font-semibold">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
