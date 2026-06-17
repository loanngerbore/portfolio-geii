import { useEffect, useState } from "react";
import { navItems } from "../data/portfolio";
import ThemeToggle from "./ThemeToggle";

export default function Navbar({ theme, onThemeChange }) {
  const [activeHref, setActiveHref] = useState("#accueil");

  useEffect(() => {
    let frameId = null;

    const updateActiveSection = () => {
      const anchorOffset = window.innerHeight * 0.36;
      let currentHref = navItems[0]?.href ?? "#accueil";

      navItems.forEach((item) => {
        const section = document.querySelector(item.href);
        if (!section) return;

        const { top } = section.getBoundingClientRect();
        if (top <= anchorOffset) {
          currentHref = item.href;
        }
      });

      setActiveHref(currentHref);
    };

    const requestUpdate = () => {
      if (frameId) return;
      frameId = window.requestAnimationFrame(() => {
        frameId = null;
        updateActiveSection();
      });
    };

    updateActiveSection();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);

    return () => {
      if (frameId) {
        window.cancelAnimationFrame(frameId);
      }
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
    };
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-ink/[0.72] backdrop-blur-2xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
        <a href="#accueil" className="group flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-lg border border-white/[0.15] bg-white/[0.06] text-sm font-semibold text-platinum shadow-glow transition group-hover:border-electric/50">
            LG
          </span>
          <span className="hidden text-sm font-medium tracking-wide text-white/[0.78] sm:block">
            Loann Gerbore
          </span>
        </a>

        <div className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.045] p-1 lg:flex">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              aria-current={activeHref === item.href ? "page" : undefined}
              className={`rounded-full border px-4 py-2 text-sm transition ${
                activeHref === item.href
                  ? "border-electric/35 bg-electric/10 text-electric shadow-glow"
                  : "border-transparent text-white/[0.62] hover:bg-white/10 hover:text-white"
              }`}
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle theme={theme} onThemeChange={onThemeChange} />
          <a
            href="#contact"
            className="hidden rounded-full border border-electric/30 bg-electric/10 px-4 py-2 text-sm font-medium text-electric transition hover:border-electric/70 hover:bg-electric/[0.15] hover:shadow-glow sm:inline-flex"
          >
            Me contacter
          </a>
        </div>
      </nav>
      <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-5 pb-3 sm:px-8 lg:hidden">
        {navItems.map((item) => (
          <a
            key={item.href}
            href={item.href}
            aria-current={activeHref === item.href ? "page" : undefined}
            className={`whitespace-nowrap rounded-full border px-3 py-2 text-xs transition ${
              activeHref === item.href
                ? "border-electric/35 bg-electric/10 text-electric shadow-glow"
                : "border-transparent text-white/[0.58] hover:bg-white/10 hover:text-white"
            }`}
          >
            {item.label}
          </a>
        ))}
      </div>
    </header>
  );
}
