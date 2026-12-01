import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { TECHNICAL_SKILLS, TECH_STACK } from '../data/portfolioData';

function TechIcon({ name, color }) {
  const cls = 'w-14 h-14 md:w-16 md:h-16';
  switch (name) {
    case 'React':
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none">
          <circle cx="32" cy="32" r="5" fill={color} />
          <ellipse cx="32" cy="32" rx="25" ry="9.5" stroke={color} strokeWidth="2.8" />
          <ellipse cx="32" cy="32" rx="25" ry="9.5" stroke={color} strokeWidth="2.8" transform="rotate(60 32 32)" />
          <ellipse cx="32" cy="32" rx="25" ry="9.5" stroke={color} strokeWidth="2.8" transform="rotate(120 32 32)" />
        </svg>
      );
    case 'JavaScript':
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none">
          <rect x="8" y="8" width="48" height="48" rx="8" fill={color} />
          <text x="22" y="47" fill="#09090b" fontSize="24" fontWeight="900" fontFamily="sans-serif">
            JS
          </text>
        </svg>
      );
    case 'Python':
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none">
          <path
            d="M31.8 10c-9.5 0-8.9 4.1-8.9 4.1v6h9.2v2H19.4S12 21.4 12 31.3c0 9.8 5.7 9.5 5.7 9.5h3.4v-5.1s-.2-5.7 5.6-5.7h9.5s5.3.1 5.3-5.2V16.1S42.9 10 31.8 10Zm-5.2 3.5a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8Z"
            fill={color}
          />
          <path
            d="M32.2 54c9.5 0 8.9-4.1 8.9-4.1v-6h-9.2v-2h12.7s7.4.7 7.4-9.2c0-9.8-5.7-9.5-5.7-9.5h-3.4v5.1s.2 5.7-5.6 5.7h-9.5s-5.3-.1-5.3 5.2v8.7S21.1 54 32.2 54Zm5.2-3.5a1.9 1.9 0 1 1 0-3.8 1.9 1.9 0 0 1 0 3.8Z"
            fill="#ffd43b"
          />
        </svg>
      );
    case 'FastAPI':
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none">
          <circle cx="32" cy="32" r="23" fill={color} />
          <path d="M34 15 21 34.5h9.5l-2 14.5L43 29.5h-9.5l.5-14.5Z" fill="#ffffff" />
        </svg>
      );
    case 'PostgreSQL':
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none">
          <path
            d="M44 17c-3.8-3.4-9-4.2-12-3.8-3-.4-8.2.4-12 3.8-5 4.4-5.5 13-3.5 19.5 1.5 4.8 4.4 8 6.8 9.2 1.7.9 3-.2 3-2v-7.5c0-1.5 1.2-2.7 2.7-2.7h6c1.5 0 2.7 1.2 2.7 2.7v7.5c0 1.8 1.3 2.9 3 2 2.4-1.2 5.3-4.4 6.8-9.2 2-6.5 1.5-15.1-3.5-19.5Z"
            stroke={color}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M32 33.5v15.5c0 3 4.5 4.2 5.8 1.2" stroke={color} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="25.5" cy="25.5" r="2" fill={color} />
          <circle cx="38.5" cy="25.5" r="2" fill={color} />
        </svg>
      );
    case 'Supabase':
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none">
          <path d="M35.5 54c-1.4 1.8-4.2.8-4.2-1.4V34.5h18.8c3 0 4.6 3.5 2.7 5.8L35.5 54Z" fill={color} />
          <path d="M28.5 10c1.4-1.8 4.2-.8 4.2 1.4v18.1H13.9c-3 0-4.6-3.5-2.7-5.8L28.5 10Z" fill="#24b47e" />
        </svg>
      );
    case 'SQLite':
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none">
          <rect x="12" y="10" width="32" height="42" rx="5" stroke={color} strokeWidth="2.8" />
          <path d="M38 14c8 6 12 16 10 34-6-6-10-14-10-34Z" fill={color} fillOpacity="0.25" stroke={color} strokeWidth="2.4" />
          <line x1="18" y1="22" x2="34" y2="22" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="18" y1="30" x2="32" y2="30" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case 'Three.js':
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none">
          <polygon points="32,8 54,48 10,48" stroke={color} strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="32,20 43,40 21,40" stroke={color} strokeWidth="2" strokeLinejoin="round" />
          <line x1="32" y1="8" x2="32" y2="48" stroke={color} strokeWidth="1.6" strokeOpacity="0.65" />
          <line x1="21" y1="28" x2="43" y2="28" stroke={color} strokeWidth="1.6" strokeOpacity="0.65" />
        </svg>
      );
    case 'GSAP':
    default:
      return (
        <svg viewBox="0 0 64 64" className={cls} fill="none">
          <circle cx="32" cy="32" r="22" stroke={color} strokeWidth="2.8" />
          <path d="M21 38c3-11 10-17 22-14-4 11-11 17-22 14Z" fill={color} />
          <circle cx="37" cy="24" r="3" fill="#09090b" />
        </svg>
      );
  }
}

export default function Skills() {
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

      tl.from('.skills-heading', { y: 20, opacity: 0, duration: 0.5, ease: 'power3.out' }).from(
        '.matrix-item',
        {
          y: 25,
          x: -10,
          opacity: 0,
          duration: 0.4,
          stagger: 0.04,
          ease: 'back.out(1.4)',
        },
        '-=0.2'
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative z-10 py-28 px-6 md:px-12 lg:px-20 border-t border-white/5"
    >
      <div className="max-w-7xl mx-auto">
        {/* Technical Skills */}
        <div className="skills-heading mb-12 flex flex-col items-center text-center">
          <p className="text-[#a31515] text-xs sm:text-sm font-bold uppercase tracking-[0.22em] mb-2">
            What I Work With
          </p>
          <h2 className="text-5xl md:text-7xl font-black text-white uppercase tracking-tight">
            TECHNICAL SKILLS.
          </h2>
          <div className="w-20 h-1.5 bg-[#a31515] rounded-full mt-4 mx-auto" />
        </div>

        <div className="red-halo max-w-6xl mx-auto">
          <div className="grid-blur grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-7 relative z-[1]">
            {TECHNICAL_SKILLS.map((skill) => (
              <div
                key={skill.title}
                className="matrix-item glass glass-grid-card rounded-3xl p-6 md:p-7 flex items-center justify-between gap-4"
              >
                <div>
                  <h3 className="text-lg md:text-2xl font-bold text-white mb-1">{skill.title}</h3>
                  <p className="text-xs sm:text-sm uppercase tracking-wider text-gray-500 font-semibold">
                    {skill.stack}
                  </p>
                </div>
                <span className="glass-chip px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider shrink-0">
                  {skill.level}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* My Tech Stack */}
        <div className="mt-24 max-w-7xl mx-auto">
          <div className="mb-12 flex flex-col items-center text-center">
            <p className="text-[#a31515] text-xs sm:text-sm font-bold uppercase tracking-[0.22em] mb-2">
              Languages &amp; Tools
            </p>
            <h3 className="text-4xl md:text-6xl font-black text-white uppercase tracking-tight">
              MY TECH STACK.
            </h3>
          </div>

          <div className="flex flex-wrap justify-center gap-4 md:gap-6">
            {TECH_STACK.map((item) => (
              <div
                key={item.name}
                className="matrix-item group glass glass-grid-card w-[132px] h-[190px] md:w-[148px] md:h-[216px] xl:w-[152px] xl:h-[224px] rounded-3xl flex flex-col items-center justify-center gap-5 p-4"
              >
                <div
                  className="transition-transform duration-300 group-hover:scale-110"
                  style={{ filter: `drop-shadow(0 0 10px ${item.glow})` }}
                >
                  <TechIcon name={item.name} color={item.color} />
                </div>
                <span className="text-xs md:text-sm font-semibold text-gray-400 group-hover:text-white tracking-wide transition-colors">
                  {item.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
