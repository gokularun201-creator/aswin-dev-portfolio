import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STATS } from '../data/portfolioData';

export default function Stats() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
          toggleActions: 'play none none none',
        },
      });

      tl.fromTo(
        '.stat-panel',
        { y: 48, opacity: 0, scale: 0.97 },
        { y: 0, opacity: 1, scale: 1, duration: 0.9, ease: 'power3.out' }
      );

      const items = el.querySelectorAll('.stat-item');
      items.forEach((item, i) => {
        const fig = item.querySelector('.stat-fig');
        const num = item.querySelector('.stat-num');
        const bar = item.querySelector('.stat-bar');
        const label = item.querySelector('.stat-label');
        const targetVal = Number(item.getAttribute('data-value') || 0);
        const startAt = 0.3 + i * 0.18;

        tl.from(fig, { y: 28, opacity: 0, duration: 0.8, ease: 'power3.out' }, startAt);

        const counter = { val: 0 };
        tl.to(
          counter,
          {
            val: targetVal,
            duration: 2.2,
            ease: 'power3.out',
            onUpdate: () => {
              if (num) num.textContent = `${Math.round(counter.val)}`;
            },
          },
          startAt
        );

        tl.fromTo(
          bar,
          { scaleX: 0 },
          { scaleX: 1, duration: 2.2, ease: 'power3.out', transformOrigin: 'center center' },
          startAt
        );

        tl.from(label, { y: 14, opacity: 0, duration: 0.6, ease: 'power3.out' }, startAt + 0.25);
      });
    }, sectionRef);

    return () => ctx.revert();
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
            {STATS.map((stat) => (
              <div
                key={stat.label}
                data-value={stat.value}
                className="stat-item px-8 py-10 md:py-14 flex flex-col items-center text-center"
              >
                <div className="stat-fig text-5xl sm:text-6xl md:text-7xl font-black text-white tracking-tight">
                  <span className="stat-num">0</span>
                  <span className="text-[#ff2a3b]">{stat.suffix}</span>
                </div>
                <div className="stat-bar w-12 h-1 bg-[#a31515] rounded-full my-4" />
                <p className="stat-label text-xs sm:text-sm uppercase tracking-[0.16em] text-gray-300 font-semibold">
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
