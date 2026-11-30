import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Projects', href: '#projects' },
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Skills', href: '#skills' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar() {
  const [active, setActive] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const sections = NAV_LINKS.map((l) => document.querySelector(l.href)).filter(Boolean);
    const onScroll = () => {
      const y = window.scrollY + 140;
      let current = '';
      for (const sec of sections) {
        if (sec.offsetTop <= y) current = `#${sec.id}`;
      }
      setActive(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="fixed top-0 left-0 w-full z-50 px-3 md:px-6 pt-3">
      <nav className="glass max-w-7xl mx-auto rounded-2xl px-5 md:px-8 py-2.5 flex items-center justify-between !bg-[#111113]/80">
        <a
          href="/"
          className="text-white text-2xl font-black uppercase tracking-tight flex items-center select-none"
        >
          <span className="text-red-600 drop-shadow-[0_0_10px_rgba(220,38,38,0.8)]">A</span>
          <span>SWIN.</span>
        </a>

        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => {
            const isActive = active === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                className={`relative py-1 text-xs uppercase tracking-[0.15em] font-bold transition-colors duration-200 group ${
                  isActive ? 'text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                {link.label}
                <span
                  className={`absolute left-0 -bottom-0.5 h-[2px] bg-[#ff2a3b] transition-all duration-300 ${
                    isActive ? 'w-full' : 'w-0 group-hover:w-full'
                  }`}
                />
              </a>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <a
            href="#contact"
            className="hidden sm:inline-block glass-red px-5 py-2 rounded-full text-white text-xs font-bold uppercase tracking-wider"
          >
            Let&apos;s Talk
          </a>
          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden p-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="md:hidden glass mt-2 max-w-7xl mx-auto rounded-2xl p-4 flex flex-col gap-3 !bg-[#111113]/95">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="text-xs uppercase tracking-[0.15em] font-bold text-gray-300 hover:text-white py-2 px-3 rounded-xl hover:bg-white/5"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#contact"
            onClick={() => setMobileOpen(false)}
            className="glass-red text-center px-5 py-2.5 rounded-full text-white text-xs font-bold uppercase tracking-wider mt-1"
          >
            Let&apos;s Talk
          </a>
        </div>
      )}
    </header>
  );
}
