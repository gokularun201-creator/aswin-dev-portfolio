import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ABOUT_FOCUS_AREAS, ABOUT_TECHNOLOGIES } from '../data/portfolioData';

export default function About() {
  const sectionRef = useRef(null);
  const rigRef = useRef(null);
  const swingRef = useRef(null);
  const shadowRef = useRef(null);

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

      tl.from('.about-heading', { x: -40, opacity: 0, duration: 0.7, ease: 'power3.out' })
        .from('.about-copy', { y: 30, opacity: 0, duration: 0.7, ease: 'power3.out' }, '-=0.5')
        .from(
          '.about-frame-wrap',
          { scale: 0.85, opacity: 0, duration: 0.8, ease: 'back.out(1.2)' },
          '-=0.6'
        )
        .from(
          '.about-pill',
          {
            scale: 0.7,
            y: 15,
            opacity: 0,
            duration: 0.4,
            stagger: 0.04,
            ease: 'back.out(1.5)',
          },
          '-=0.6'
        );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const rig = rigRef.current;
    const swing = swingRef.current;
    const shadow = shadowRef.current;
    if (!rig || !swing) return;

    let angle = -0.025;
    let vel = 0;
    let yaw = 0;
    let targetAngle = 0;
    let dragging = false;
    let lastPointerX = 0;
    let animId = 0;
    let lastTime = performance.now();

    const clamp = (v, lim) => Math.max(-lim, Math.min(lim, v));

    const onWindowPointerMove = (e) => {
      if (dragging) {
        const rect = rig.getBoundingClientRect();
        const nailX = rect.left + rect.width / 2;
        const nailY = rect.top + 7;
        targetAngle = clamp(
          Math.atan2(-(e.clientX - nailX), Math.max(e.clientY - nailY, 60)),
          0.38
        );
        return;
      }

      const rect = rig.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
      if (dist < 900) {
        const vx = e.clientX - lastPointerX;
        const falloff = 1 - dist / 900;
        vel += clamp(-vx * 9e-4 * falloff, 0.25);
      }
      lastPointerX = e.clientX;
    };

    const onPointerDown = (e) => {
      dragging = true;
      swing.setPointerCapture(e.pointerId);
      const rect = rig.getBoundingClientRect();
      const nailX = rect.left + rect.width / 2;
      const nailY = rect.top + 7;
      targetAngle = clamp(
        Math.atan2(-(e.clientX - nailX), Math.max(e.clientY - nailY, 60)),
        0.38
      );
    };

    const onPointerUp = () => {
      dragging = false;
      targetAngle = 0;
    };

    window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
    swing.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);

    const step = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const stiffness = dragging ? 70 : 26;
      vel += -stiffness * (angle - targetAngle) * dt;
      vel *= Math.exp(-3.2 * dt);
      angle += vel * dt;

      if (Math.abs(angle) > 0.38) {
        angle = Math.sign(angle) * 0.38;
        vel *= -0.3;
      }

      yaw += (vel * 0.6 - yaw) * (1 - Math.exp(-6 * dt));
      const deg = (angle * 180) / Math.PI;
      const yawDeg = clamp(yaw, 0.4) * 30;

      swing.style.transform = `rotateZ(${deg.toFixed(2)}deg) rotateY(${yawDeg.toFixed(2)}deg)`;
      if (shadow) {
        shadow.style.transform = `translateX(${(-deg * 2.2).toFixed(2)}px) rotateZ(${(
          deg * 0.8
        ).toFixed(2)}deg)`;
      }

      animId = requestAnimationFrame(step);
    };

    animId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('pointermove', onWindowPointerMove);
      swing.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  return (
    <section id="about" ref={sectionRef} className="relative z-10 py-24 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-5 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Column */}
        <div className="lg:col-span-7">
          <p className="text-[#a31515] text-xs sm:text-sm font-bold uppercase tracking-[0.22em] mb-2">
            Engineer · Developer · Builder
          </p>
          <h2 className="about-heading text-5xl sm:text-6xl md:text-8xl font-black text-white uppercase tracking-tight">
            ABOUT ME.
          </h2>
          <div className="w-24 h-1.5 bg-[#a31515] rounded-full mt-4 mb-10" />

          <div className="red-halo about-copy">
            <div className="glass glass-panel-card rounded-3xl p-5 md:p-12 space-y-7">
              <p className="text-gray-200 text-base md:text-2xl font-medium leading-relaxed">
                I&apos;m a Computer Science Engineering student and independent developer who builds
                full-stack and AI-powered software.
              </p>

              <p className="text-gray-400 text-base md:text-xl leading-relaxed">
                I turn ideas into working products, from clean backends and databases to interactive
                front ends.
              </p>

              <div className="pt-2 space-y-6">
                <div>
                  <h3 className="text-xs md:text-base font-bold uppercase tracking-wider text-gray-500 mb-3 md:mb-4">
                    Technologies
                  </h3>
                  <div className="flex flex-wrap gap-2.5 md:gap-3">
                    {ABOUT_TECHNOLOGIES.map((tech) => (
                      <span
                        key={tech}
                        className="about-pill glass-chip px-4 py-1.5 md:px-5 md:py-2.5 rounded-full text-sm md:text-lg font-bold"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs md:text-base font-bold uppercase tracking-wider text-gray-500 mb-3 md:mb-4">
                    Areas of Focus
                  </h3>
                  <div className="flex flex-wrap gap-2.5 md:gap-3">
                    {ABOUT_FOCUS_AREAS.map((area) => (
                      <span
                        key={area}
                        className="about-pill text-red-300 ring-1 ring-red-500/30 bg-[#a31515]/10 px-3.5 py-1.5 md:px-4 md:py-2 rounded-full text-xs md:text-base font-semibold"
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
        <div className="about-frame-wrap lg:col-span-5 lg:sticky lg:top-28 flex justify-center">
          <div ref={rigRef} className="hang-rig w-[18rem] sm:w-[20rem] md:w-[26rem]">
            <div className="hang-nail" />
            <div ref={shadowRef} className="hang-shadow" />

            <div ref={swingRef} className="hang-swing" title="Drag to swing">
              <svg className="hang-strings" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none">
                <line x1="50" y1="0" x2="12" y2="100" stroke="rgba(255,255,255,0.38)" strokeWidth="1.2" />
                <line x1="50" y1="0" x2="88" y2="100" stroke="rgba(255,255,255,0.38)" strokeWidth="1.2" />
              </svg>

              <div className="hang-frame w-full">
                <div className="hang-ring-l" />
                <div className="hang-ring-r" />
                <div className="hang-glare" />

                <div className="relative rounded-xl overflow-hidden aspect-[4/5] bg-[#0b0b0f] ring-1 ring-white/15">
                  <img
                    src="/media/profile.jpg"
                    alt="Portrait in dark crimson studio lighting"
                    draggable={false}
                    className="w-full h-full object-cover object-top select-none"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                  <div className="absolute bottom-5 left-4 right-4 text-center">
                    <p className="text-white text-xl md:text-2xl font-black uppercase tracking-wider leading-tight">
                      <span className="text-red-600">G</span>OKUL R
                    </p>
                    <p className="text-xs font-mono uppercase tracking-[0.22em] text-red-400 mt-1">
                      INDEPENDENT DEVELOPER
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
