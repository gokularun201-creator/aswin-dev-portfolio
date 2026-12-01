import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Mail, Phone, CheckCircle2 } from 'lucide-react';
import { CONTACT_INFO } from '../data/portfolioData';
import VenomButton from './VenomButton';

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 32 32" className="w-6 h-6 fill-current" aria-hidden="true">
      <path d="M16.01 3C8.83 3 3 8.82 3 16c0 2.29.6 4.53 1.74 6.5L3 29l6.67-1.74A12.93 12.93 0 0 0 16.01 29C23.18 29 29 23.18 29 16S23.18 3 16.01 3Zm0 23.62c-2.01 0-3.98-.54-5.7-1.56l-.41-.24-3.96 1.03 1.06-3.86-.27-.4A10.6 10.6 0 0 1 5.38 16c0-5.86 4.77-10.62 10.63-10.62 5.86 0 10.62 4.76 10.62 10.62s-4.76 10.62-10.62 10.62Zm5.82-7.96c-.32-.16-1.89-.93-2.18-1.04-.29-.1-.5-.16-.71.16-.21.32-.82 1.04-1.01 1.25-.18.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.18.21-.32.32-.53.1-.21.05-.4-.03-.56-.08-.16-.71-1.72-.98-2.36-.26-.62-.52-.54-.71-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.1-1.12 2.67s1.15 3.1 1.31 3.31c.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.68.77.24 1.46.21 2.01.13.61-.09 1.89-.77 2.15-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37Z" />
    </svg>
  );
}

export default function Contact() {
  const sectionRef = useRef(null);
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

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

      tl.from('.contact-heading', { y: 20, opacity: 0, duration: 0.6, ease: 'power3.out' }).from(
        '.contact-body',
        { y: 30, opacity: 0, duration: 0.7, ease: 'back.out(1.4)' },
        '-=0.3'
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return;
    setSubmitted(true);
    setForm({ name: '', email: '', message: '' });
    setTimeout(() => setSubmitted(false), 5000);
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative z-10 py-28 px-6 md:px-16 lg:px-24 border-t border-white/5"
    >
      <div className="max-w-4xl mx-auto">
        <div className="contact-heading mb-12 flex flex-col items-center text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="inline-block w-2 h-2 rounded-full bg-[#ff2a3b] shadow-[0_0_10px_#ff2a3b]" />
            <p className="text-[#a31515] text-xs sm:text-sm font-bold uppercase tracking-[0.22em]">
              Get In Touch
            </p>
          </div>
          <h2 className="text-5xl md:text-7xl font-black text-white uppercase tracking-tight">
            CONTACT.
          </h2>
          <div className="w-20 h-1.5 bg-[#a31515] rounded-full mt-4 mx-auto" />
        </div>

        <div className="contact-body">
          {/* Vertically Stacked Quick Contact Cards */}
          <div className="space-y-4 mb-8">
            <a
              href={CONTACT_INFO.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="whatsapp-card glass glass-hover rounded-3xl px-6 py-5 md:px-8 flex items-center gap-4 no-underline group"
            >
              <div className="w-12 h-12 rounded-full bg-[#25d366]/15 border border-[#25d366]/35 flex items-center justify-center text-[#25d366] shrink-0">
                <WhatsAppIcon />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-gray-400 font-semibold">
                  WhatsApp
                </p>
                <p className="text-base md:text-lg font-bold text-white group-hover:text-[#25d366] transition-colors">
                  {CONTACT_INFO.phone}
                </p>
              </div>
            </a>

            <a
              href={CONTACT_INFO.telUrl}
              className="glass glass-hover rounded-3xl px-6 py-5 md:px-8 flex items-center gap-4 no-underline group"
            >
              <div className="glass-chip w-12 h-12 rounded-full flex items-center justify-center text-red-500 shrink-0">
                <Phone size={20} />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-gray-400 font-semibold">Call</p>
                <p className="text-base md:text-lg font-bold text-white group-hover:text-[#ff334b] transition-colors">
                  {CONTACT_INFO.phone}
                </p>
              </div>
            </a>
          </div>

          {/* Contact Form Card */}
          <div className="red-halo">
            <div className="glass glass-panel-card rounded-3xl p-8 md:p-14">
              {/* Top Status Bar */}
              <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="glass-chip w-10 h-10 rounded-full flex items-center justify-center text-red-500 shrink-0">
                    <Mail size={18} />
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-gray-400">
                      Direct Inquiries
                    </p>
                    <a
                      href={`mailto:${CONTACT_INFO.email}`}
                      className="text-sm sm:text-base font-semibold text-white hover:text-[#ff334b] transition-colors"
                    >
                      {CONTACT_INFO.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs text-emerald-400 font-mono uppercase tracking-wider">
                    Open To New Projects
                  </span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6 flex flex-col">
                <div>
                  <label className="block text-sm md:text-base font-bold text-gray-300 mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Your Name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="glass-input w-full rounded-3xl px-6 py-5 text-lg md:text-xl"
                  />
                </div>

                <div>
                  <label className="block text-sm md:text-base font-bold text-gray-300 mb-2">
                    Your Email
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="your.email@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="glass-input w-full rounded-3xl px-6 py-5 text-lg md:text-xl"
                  />
                </div>

                <div>
                  <label className="block text-sm md:text-base font-bold text-gray-300 mb-2">
                    Message &amp; Project Scope
                  </label>
                  <textarea
                    rows={5}
                    required
                    placeholder="Tell me about your idea, timeline and what you need built..."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="glass-input w-full rounded-3xl px-6 py-5 text-lg md:text-xl resize-none"
                  />
                </div>

                <div className="pt-2 flex flex-col items-center gap-4 self-center">
                  <VenomButton type="submit" width={180} height={56}>
                    Send Message
                  </VenomButton>

                  {submitted && (
                    <div className="flex items-center gap-2 text-emerald-400 text-sm font-medium">
                      <CheckCircle2 size={18} />
                      <span>Message received! Gokul R will get back to you soon.</span>
                    </div>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
