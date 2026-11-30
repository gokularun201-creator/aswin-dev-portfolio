export default function Footer() {
  return (
    <footer className="relative z-10 glass-bar w-full text-white py-14 px-6 md:px-16 border-t border-white/5">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
        {/* Left */}
        <div className="text-center md:text-left">
          <a href="/" className="text-2xl font-black uppercase tracking-tight inline-block mb-1">
            <span className="text-red-600 drop-shadow-[0_0_10px_rgba(220,38,38,0.8)]">A</span>
            <span>SWIN.</span>
          </a>
          <p className="text-xs font-mono tracking-widest uppercase text-gray-400">
            Full-Stack &amp; AI Developer
          </p>
        </div>

        {/* Center */}
        <div className="flex items-center gap-3">
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="glass-chip px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider"
          >
            GitHub
          </a>
          <a
            href="https://linkedin.com"
            target="_blank"
            rel="noopener noreferrer"
            className="glass-chip px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider"
          >
            LinkedIn
          </a>
        </div>

        {/* Right */}
        <div className="flex flex-col items-center md:items-end gap-3">
          <div className="flex flex-wrap justify-center gap-5 text-xs uppercase tracking-wider text-gray-400 font-semibold">
            <a href="#about" className="hover:text-white transition-colors">
              About
            </a>
            <a href="#skills" className="hover:text-white transition-colors">
              Skills
            </a>
            <a href="#projects" className="hover:text-white transition-colors">
              Projects
            </a>
            <a href="#services" className="hover:text-white transition-colors">
              Services
            </a>
            <a href="#contact" className="hover:text-white transition-colors">
              Contact
            </a>
          </div>
          <p className="text-xs text-gray-500">© 2026 Aswin. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
