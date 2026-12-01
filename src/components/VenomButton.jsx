import { useState } from 'react';

export default function VenomButton({
  children,
  href,
  onClick,
  type = 'button',
  width = 210,
  height = 56,
  className = '',
}) {
  const [hovered, setHovered] = useState(false);

  const inner = (
    <div
      data-cursor="venom"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative inline-flex items-center justify-center rounded-full select-none transition-all duration-300 ${className}`}
      style={{
        minWidth: `${width}px`,
        height: `${height}px`,
        padding: '0 28px',
        background: hovered
          ? 'linear-gradient(180deg, rgba(34,34,42,0.96) 0%, rgba(12,12,16,0.98) 100%)'
          : 'linear-gradient(180deg, rgba(24,24,30,0.92) 0%, rgba(10,10,13,0.96) 100%)',
        border: hovered ? '1px solid rgba(255, 75, 95, 0.55)' : '1px solid rgba(255, 255, 255, 0.22)',
        boxShadow: hovered
          ? 'inset 0 1px 0 rgba(255,255,255,0.45), 0 12px 34px -8px rgba(255, 42, 59, 0.55), 0 8px 24px rgba(0,0,0,0.75)'
          : 'inset 0 1px 0 rgba(255,255,255,0.32), 0 10px 28px -10px rgba(255, 30, 56, 0.35), 0 8px 20px rgba(0,0,0,0.65)',
        transform: hovered ? 'translateY(-2px)' : 'translateY(0)',
      }}
    >
      <span className="relative z-10 text-xs sm:text-sm font-bold uppercase tracking-[0.16em] text-white whitespace-nowrap">
        {children}
      </span>
    </div>
  );

  if (href) {
    return (
      <a href={href} className="inline-block no-underline">
        {inner}
      </a>
    );
  }

  return (
    <button type={type} onClick={onClick} className="inline-block bg-transparent border-0 p-0">
      {inner}
    </button>
  );
}
