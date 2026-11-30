import { useEffect, useRef, useState } from 'react';

export default function VenomButton({
  children,
  href,
  onClick,
  type = 'button',
  width = 210,
  height = 60,
  className = '',
}) {
  const canvasRef = useRef(null);
  const [hovered, setHovered] = useState(false);
  const mouseRef = useRef({ x: 0.5, y: 0.5, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const padX = 170;
    const padY = 170;
    const cw = width + padX * 2;
    const ch = height + padY * 2;
    canvas.width = cw;
    canvas.height = ch;

    let animId = 0;
    let time = 0;

    const tendrils = Array.from({ length: 14 }, (_, i) => ({
      angle: (i / 14) * Math.PI * 2,
      speed: 0.02 + Math.random() * 0.02,
      amp: 2 + Math.random() * 4,
      phase: Math.random() * Math.PI * 2,
    }));

    const draw = () => {
      time += hovered ? 0.09 : 0.035;
      ctx.clearRect(0, 0, cw, ch);

      const cx = cw / 2;
      const cy = ch / 2;
      const rx = width / 2;
      const ry = height / 2;

      // Crimson outer aura
      const aura = ctx.createRadialGradient(cx, cy, ry * 0.4, cx, cy, rx * 1.45);
      aura.addColorStop(0, hovered ? 'rgba(255, 42, 59, 0.42)' : 'rgba(216, 30, 47, 0.24)');
      aura.addColorStop(1, 'rgba(216, 30, 47, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * 1.45, ry * 1.85, 0, 0, Math.PI * 2);
      ctx.fill();

      // Organic symbiote pill path
      const steps = 64;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const theta = (i / steps) * Math.PI * 2;
        const cos = Math.cos(theta);
        const sin = Math.sin(theta);

        // Squircle/pill base
        const px = Math.sign(cos) * Math.pow(Math.abs(cos), 0.55) * rx;
        const py = Math.sign(sin) * Math.pow(Math.abs(sin), 0.72) * ry;

        const ripple =
          Math.sin(theta * 5 + time * 1.4) * (hovered ? 3.2 : 1.3) +
          Math.cos(theta * 3 - time) * (hovered ? 2.1 : 0.8);

        const x = cx + px + cos * ripple;
        const y = cy + py + sin * ripple;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();

      const bodyGrad = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
      bodyGrad.addColorStop(0, '#141418');
      bodyGrad.addColorStop(0.5, '#070709');
      bodyGrad.addColorStop(1, '#1a090d');
      ctx.fillStyle = bodyGrad;
      ctx.fill();

      ctx.lineWidth = hovered ? 1.8 : 1.25;
      ctx.strokeStyle = hovered ? 'rgba(255, 51, 75, 0.95)' : 'rgba(255, 42, 59, 0.6)';
      ctx.stroke();

      // Symbiote droplets on hover
      if (hovered) {
        for (const t of tendrils) {
          const a = t.angle + Math.sin(time + t.phase) * 0.15;
          const dist = 1 + 0.08 * Math.sin(time * 2 + t.phase);
          const dx = cx + Math.cos(a) * rx * dist;
          const dy = cy + Math.sin(a) * ry * dist;
          ctx.fillStyle = 'rgba(255, 42, 59, 0.65)';
          ctx.beginPath();
          ctx.arc(dx, dy, 1.6 + Math.sin(time + t.phase) * 0.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animId);
  }, [width, height, hovered]);

  const inner = (
    <div
      data-cursor="venom"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        mouseRef.current.active = false;
      }}
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: `${width}px`, height: `${height}px` }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{ width: `${width + 340}px`, height: `${height + 340}px` }}
      />
      <span className="relative z-10 text-xs sm:text-sm font-bold uppercase tracking-[0.16em] text-white transition-transform duration-200 group-hover:scale-105">
        {children}
      </span>
    </div>
  );

  if (href) {
    return (
      <a href={href} className="group inline-block no-underline">
        {inner}
      </a>
    );
  }

  return (
    <button type={type} onClick={onClick} className="group inline-block bg-transparent border-0 p-0">
      {inner}
    </button>
  );
}
