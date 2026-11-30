import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowUpRight } from 'lucide-react';
import { SERVICES } from '../data/portfolioData';

export default function Services() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top 80%',
          toggleActions: 'play none none reverse',
        },
      });

      tl.from('.services-heading', { y: 20, opacity: 0, duration: 0.5, ease: 'power3.out' }).from(
        '.service-item',
        {
          y: 25,
          x: -10,
          opacity: 0,
          duration: 0.45,
          stagger: 0.07,
          ease: 'back.out(1.4)',
        },
        '-=0.2'
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleCardPointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <section
      id="services"
      ref={sectionRef}
      className="relative z-10 py-20 px-6 md:px-16 lg:px-24 border-t border-white/5"
    >
      <div className="max-w-7xl mx-auto">
        <div className="services-heading mb-12">
          <div className="flex items-center gap-2.5 mb-2">
            <span className="inline-block w-2 h-2 rounded-full bg-[#ff2a3b] shadow-[0_0_10px_#ff2a3b]" />
            <p className="text-[#a31515] text-xs sm:text-sm font-bold uppercase tracking-[0.22em]">
              What I Do
            </p>
          </div>
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-black text-white uppercase tracking-tight">
            SERVICES &amp; PRICING.
          </h2>
          <div className="w-12 h-1 bg-[#a31515] rounded-full mt-4" />
        </div>

        <div className="grid-blur max-w-4xl grid grid-cols-2 gap-3 md:flex md:flex-col md:gap-4">
          {SERVICES.map((svc) => (
            <a
              key={svc.num}
              href="#contact"
              onPointerMove={handleCardPointerMove}
              className="service-item group glass glass-grid-card rounded-3xl p-4 sm:p-5 md:px-7 md:py-5 flex flex-col md:flex-row md:items-center justify-between gap-4 no-underline overflow-hidden"
            >
              <div className="card-spotlight" />

              <div className="relative z-[1] flex flex-col md:flex-row md:items-center gap-3 md:gap-5">
                <span className="glass-chip w-fit px-3 py-1 rounded-full text-xs font-mono font-bold text-gray-300">
                  {svc.num}
                </span>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="text-sm sm:text-base md:text-lg font-bold text-white group-hover:text-[#ff334b] transition-colors">
                    {svc.title}
                  </h3>
                  {svc.badge && (
                    <span className="glass-chip-red px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider">
                      {svc.badge}
                    </span>
                  )}
                </div>
              </div>

              <div className="relative z-[1] flex items-center justify-between md:justify-end gap-4">
                <div className="flex flex-col md:items-end">
                  <span className="text-[11px] uppercase tracking-wider text-gray-400">
                    {svc.priceType}
                  </span>
                  <span className="text-sm sm:text-base font-bold text-white">{svc.price}</span>
                </div>

                <span className="w-9 h-9 rounded-full border border-white/15 bg-white/5 flex items-center justify-center text-gray-300 group-hover:bg-[#d81e2f] group-hover:border-[#ff334b] group-hover:text-white transition-all shrink-0">
                  <ArrowUpRight size={16} />
                </span>
              </div>
            </a>
          ))}
        </div>

        <p className="text-xs sm:text-sm text-gray-500 mt-6 max-w-4xl">
          *Final pricing depends on features, complexity, timeline and project scope.
        </p>
      </div>
    </section>
  );
}
