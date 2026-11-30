import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Mail, MessageCircle, Phone, CheckCircle2 } from 'lucide-react';
import { CONTACT_INFO } from '../data/portfolioData';
import VenomButton from './VenomButton';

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
        <div className="contact-heading mb-12">
          <div className="flex items-center gap-2.5 mb-2">
            <span className="inline-block w-2 h-2 rounded-full bg-[#ff2a3b] shadow-[0_0_10px_#ff2a3b]" />
            <p className="text-[#a31515] text-xs sm:text-sm font-bold uppercase tracking-[0.22em]">
              Get In Touch
            </p>
          </div>
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-black text-white uppercase tracking-tight">
            CONTACT.
          </h2>
          <div className="w-20 h-1.5 bg-[#a31515] rounded-full mt-4" />
        </div>

        <div className="contact-body">
          {/* Quick Contact Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6 mb-8">
            <a
              href={CONTACT_INFO.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="whatsapp-card glass glass-hover rounded-3xl px-6 py-5 md:px-8 flex items-center gap-4 no-underline group"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#25d366]/15 border border-[#25d366]/35 flex items-center justify-center text-[#25d366]">
                <MessageCircle size={20} />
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
              <div className="w-11 h-11 rounded-2xl bg-[#a31515]/20 border border-[#ff334b]/35 flex items-center justify-center text-[#ff334b]">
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
                  <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#ff2a3b]">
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

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Your Name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="glass-input w-full rounded-3xl px-6 py-5 text-sm sm:text-base"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-2">
                    Your Email
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="your.email@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="glass-input w-full rounded-3xl px-6 py-5 text-sm sm:text-base"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-2">
                    Message &amp; Project Scope
                  </label>
                  <textarea
                    rows={6}
                    required
                    placeholder="Tell me about your idea, timeline and what you need built..."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="glass-input w-full rounded-3xl px-6 py-5 text-sm sm:text-base resize-y"
                  />
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                  <VenomButton type="submit" width={166} height={60}>
                    Send Message
                  </VenomButton>

                  {submitted && (
                    <div className="flex items-center gap-2 text-emerald-400 text-sm font-medium">
                      <CheckCircle2 size={18} />
                      <span>Message received! Aswin will get back to you soon.</span>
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
