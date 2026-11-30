import { useEffect, useRef, useState } from 'react';
import { ABOUT_FOCUS_AREAS, ABOUT_TECHNOLOGIES } from '../data/portfolioData';

export default function About() {
  const [angle, setAngle] = useState(-1.5);
  const draggingRef = useRef(false);
  const velocityRef = useRef(0);
  const angleRef = useRef(-1.5);
  const lastXRef = useRef(0);

  useEffect(() => {
    let animId = 0;
    const step = () => {
      if (!draggingRef.current) {
        // Pendulum spring physics
        const k = 0.045;
        const damping = 0.94;
        const force = -k * angleRef.current;
        velocityRef.current = (velocityRef.current + force) * damping;
        angleRef.current += velocityRef.current;
        setAngle(angleRef.current);
      }
      animId = requestAnimationFrame(step);
    };
    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, []);

  const onPointerDown = (e) => {
    draggingRef.current = true;
    lastXRef.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    angleRef.current = Math.max(-18, Math.min(18, angleRef.current + dx * 0.18));
    velocityRef.current = dx * 0.08;
    setAngle(angleRef.current);
  };

  const onPointerUp = () => {
    draggingRef.current = false;
  };

  return (
    <section id="about" className="relative z-10 py-24 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-5 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Column */}
        <div className="lg:col-span-7">
          <p className="text-[#a31515] text-xs sm:text-sm font-bold uppercase tracking-[0.22em] mb-2">
            Engineer · Developer · Builder
          </p>
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-black text-white uppercase tracking-tight">
            ABOUT ME.
          </h2>
          <div className="w-24 h-1.5 bg-[#a31515] rounded-full mt-4 mb-10" />

          <div className="red-halo">
            <div className="glass glass-panel-card rounded-3xl p-5 md:p-12 space-y-7">
              <p className="text-gray-200 text-base md:text-2xl font-medium leading-relaxed">
                I&apos;m a Computer Science Engineering student and independent developer who builds
                full-stack and AI-powered software.
              </p>

              <p className="text-gray-400 text-base md:text-xl leading-relaxed">
                I turn ideas into working products, from clean backends and databases to interactive
                front ends.
              </p>

              <div className="pt-2 space-y-5">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-gray-400 mb-3">
                    Technologies
                  </h3>
                  <div className="flex flex-wrap gap-2.5">
                    {ABOUT_TECHNOLOGIES.map((tech) => (
                      <span
                        key={tech}
                        className="glass-chip px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-gray-400 mb-3">
                    Areas of Focus
                  </h3>
                  <div className="flex flex-wrap gap-2.5">
                    {ABOUT_FOCUS_AREAS.map((area) => (
                      <span
                        key={area}
                        className="text-red-300 ring-1 ring-red-500/30 bg-[#a31515]/10 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Hanging Photo Frame */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 flex justify-center">
          <div className="hang-rig w-full max-w-[340px]">
            <div className="hang-nail" />
            <svg className="hang-strings" viewBox="0 0 180 54" fill="none">
              <line x1="90" y1="0" x2="26" y2="54" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />
              <line x1="90" y1="0" x2="154" y2="54" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />
            </svg>

            <div
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              style={{ transform: `rotate(${angle}deg)` }}
              className="hang-frame w-full"
              title="Drag to swing"
            >
              <div className="hang-ring left-[20%]" />
              <div className="hang-ring right-[20%]" />
              <div className="hang-glare" />

              <div className="relative rounded-xl overflow-hidden aspect-[4/5] bg-[#0b0b0f]">
                <img
                  src="/media/profile.webp"
                  alt="Portrait of Aswin in a navy suit"
                  draggable={false}
                  className="w-full h-full object-cover object-top select-none"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <p className="text-white text-lg font-bold leading-tight">Aswin</p>
                  <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#ff2a3b]">
                    Independent Developer
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
