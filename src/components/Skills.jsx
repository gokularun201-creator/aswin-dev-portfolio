import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { TECHNICAL_SKILLS, TECH_STACK } from '../data/portfolioData';

function TechIcon({ name, color }) {
  switch (name) {
    case 'React':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11" fill="none">
          <circle cx="24" cy="24" r="3.6" fill={color} />
          <ellipse cx="24" cy="24" rx="18" ry="7" stroke={color} strokeWidth="2.2" />
          <ellipse cx="24" cy="24" rx="18" ry="7" stroke={color} strokeWidth="2.2" transform="rotate(60 24 24)" />
          <ellipse cx="24" cy="24" rx="18" ry="7" stroke={color} strokeWidth="2.2" transform="rotate(120 24 24)" />
        </svg>
      );
    case 'JavaScript':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11" fill="none">
          <rect x="7" y="7" width="34" height="34" rx="6" fill={color} />
          <text x="16" y="34" fill="#09090b" fontSize="16" fontWeight="900" fontFamily="monospace">
            JS
          </text>
        </svg>
      );
    case 'Python':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11" fill="none">
          <path d="M24 8c-7 0-6.5 3-6.5 3v4.5h6.8v1.5H14.8S10 16.5 10 23.8c0 7.2 4.2 7 4.2 7h2.5v-3.8s-.1-4.2 4.1-4.2h7s3.9.1 3.9-3.8V12.5S32.3 8 24 8Zm-3.8 2.6a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8Z" fill={color} />
          <path d="M24 40c7 0 6.5-3 6.5-3v-4.5h-6.8V31h9.5s4.8.5 4.8-6.8c0-7.2-4.2-7-4.2-7h-2.5v3.8s.1 4.2-4.1 4.2h-7s-3.9-.1-3.9 3.8v6.5S15.7 40 24 40Zm3.8-2.6a1.4 1.4 0 1 1 0-2.8 1.4 1.4 0 0 1 0 2.8Z" fill="#ffd43b" />
        </svg>
      );
    case 'FastAPI':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11" fill="none">
          <circle cx="24" cy="24" r="17" fill={color} />
          <path d="M25.5 12 16 26h7l-1.5 10L32 22h-7l.5-10Z" fill="#ffffff" />
        </svg>
      );
    case 'PostgreSQL':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11" fill="none">
          <ellipse cx="24" cy="14" rx="13" ry="5.5" stroke={color} strokeWidth="2.5" />
          <path d="M11 14v10c0 3 5.8 5.5 13 5.5s13-2.5 13-5.5V14" stroke={color} strokeWidth="2.5" />
          <path d="M11 24v10c0 3 5.8 5.5 13 5.5s13-2.5 13-5.5V24" stroke={color} strokeWidth="2.5" />
        </svg>
      );
    case 'Supabase':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11" fill="none">
          <path d="M26.5 40c-1 1.3-3 .6-3-1V26h13.8c2.2 0 3.4 2.6 2 4.3L26.5 40Z" fill={color} />
          <path d="M21.5 8c1-1.3 3-.6 3 1v13H10.7c-2.2 0-3.4-2.6-2-4.3L21.5 8Z" fill="#24b47e" />
        </svg>
      );
    case 'SQLite':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11" fill="none">
          <rect x="10" y="9" width="28" height="30" rx="5" stroke={color} strokeWidth="2.5" />
          <line x1="16" y1="18" x2="32" y2="18" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="16" y1="25" x2="28" y2="25" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="16" y1="32" x2="24" y2="32" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'Three.js':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11" fill="none">
          <polygon points="24,8 40,36 8,36" stroke={color} strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="24,18 32,32 16,32" stroke={color} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'GSAP':
    default:
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11" fill="none">
          <circle cx="24" cy="24" r="16" stroke={color} strokeWidth="2.5" />
          <path d="M16 28c2-8 7-12 16-10-3 8-8 12-16 10Z" fill={color} />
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
        <div className="skills-heading mb-12">
          <p className="text-[#a31515] text-xs sm:text-sm font-bold uppercase tracking-[0.22em] mb-2">
            What I Work With
          </p>
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-black text-white uppercase tracking-tight">
            TECHNICAL SKILLS.
          </h2>
          <div className="w-20 h-1.5 bg-[#a31515] rounded-full mt-4" />
        </div>

        <div className="red-halo max-w-6xl">
          <div className="grid-blur grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-7 relative z-[1]">
            {TECHNICAL_SKILLS.map((skill) => (
              <div
                key={skill.title}
                className="matrix-item glass glass-grid-card rounded-3xl p-6 md:p-7 flex items-center justify-between gap-4"
              >
                <div>
                  <h3 className="text-lg md:text-xl font-bold text-white mb-1">{skill.title}</h3>
                  <p className="text-xs sm:text-sm text-gray-400 font-mono">{skill.stack}</p>
                </div>
                <span
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider shrink-0 ${
                    skill.level === 'Advanced' ? 'glass-chip-red' : 'glass-chip'
                  }`}
                >
                  {skill.level}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* My Tech Stack */}
        <div className="mt-24 max-w-7xl">
          <div className="mb-12">
            <p className="text-[#a31515] text-xs sm:text-sm font-bold uppercase tracking-[0.22em] mb-2">
              Languages &amp; Tools
            </p>
            <h3 className="text-2xl sm:text-4xl md:text-5xl font-black text-white uppercase tracking-tight">
              MY TECH STACK.
            </h3>
            <div className="w-16 h-1.5 bg-[#a31515] rounded-full mt-4" />
          </div>

          <div className="flex flex-wrap justify-center gap-4 md:gap-6">
            {TECH_STACK.map((item) => (
              <div
                key={item.name}
                className="matrix-item group glass glass-grid-card w-[132px] h-[190px] md:w-[148px] md:h-[216px] xl:w-[152px] xl:h-[224px] rounded-3xl flex flex-col items-center justify-center gap-5 p-4"
              >
                <div
                  className="transition-transform duration-300 group-hover:scale-110"
                  style={{ filter: `drop-shadow(0 0 18px ${item.glow})` }}
                >
                  <TechIcon name={item.name} color={item.color} />
                </div>
                <span className="text-xs sm:text-sm font-bold text-gray-200 group-hover:text-white tracking-wide">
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
