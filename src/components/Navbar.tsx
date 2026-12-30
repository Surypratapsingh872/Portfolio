import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { label: 'HOME', href: '#home' },
  { label: 'ABOUT', href: '#about' },
  { label: 'PROJECTS', href: '#projects' },
  { label: 'ACHIEVEMENTS', href: '#achievements' },
  { label: 'TOOLKIT', href: '#toolkit' },
  { label: 'GITHUB', href: '#github' },
  { label: 'JOURNEY', href: '#journey' },
  { label: 'CONTACT', href: '#contact' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [active, setActive] = useState('#home');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      const scrollPos = window.scrollY + 180;
      for (let i = NAV_ITEMS.length - 1; i >= 0; i--) {
        const id = NAV_ITEMS[i].href.slice(1);
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          setActive(NAV_ITEMS[i].href);
          break;
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-[#e11d48]/18 bg-[#070304]/85 backdrop-blur-xl'
          : 'bg-transparent'
      }`}
    >
      <nav
        className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8"
        aria-label="Primary navigation"
      >
        <a
          href="#home"
          className="group flex items-center gap-3 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e11d48]"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#e11d48]/40 bg-[#1f060c]/80 font-display text-sm font-extrabold tracking-widest text-white transition-colors group-hover:border-[#ff2e55] group-hover:bg-[#e11d48]">
            SPS
          </span>
          <span className="hidden font-display text-xs font-bold uppercase tracking-[0.22em] text-zinc-200 sm:block">
            Sury Pratap Singh
          </span>
        </a>

        {/* Public Navigation — intentionally excludes Admin Dashboard */}
        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = active === item.href;
            return (
              <li key={item.href}>
                <a
                  href={item.href}
                  className={`relative px-3.5 py-2 font-mono text-[11px] font-medium tracking-[0.16em] transition-colors ${
                    isActive ? 'text-[#ff2e55]' : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-dot"
                      className="absolute inset-x-3.5 bottom-0.5 h-[2px] rounded-full bg-[#ff2e55]"
                    />
                  )}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-3">
          <a
            href="/resume"
            className="hidden rounded-full border border-[#e11d48]/40 bg-[#1f060c]/70 px-4 py-2 font-mono text-[11px] font-semibold tracking-[0.16em] text-white transition hover:border-[#ff2e55] hover:bg-[#e11d48] sm:inline-flex"
          >
            RESUME
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#e11d48]/30 bg-[#120408]/80 text-white lg:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-b border-[#e11d48]/20 bg-[#0b0306]/95 backdrop-blur-2xl lg:hidden"
          >
            <ul className="flex flex-col px-6 py-4">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`block border-b border-white/5 py-3 font-mono text-xs tracking-[0.2em] ${
                      active === item.href ? 'text-[#ff2e55]' : 'text-zinc-200'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              <li className="pt-4">
                <a
                  href="/resume"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex w-full items-center justify-center rounded-full bg-[#e11d48] px-5 py-3 font-mono text-xs font-semibold tracking-[0.18em] text-white"
                >
                  VIEW / DOWNLOAD RESUME
                </a>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
