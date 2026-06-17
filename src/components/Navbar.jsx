import { navItems } from "../data/portfolio";
import ThemeToggle from "./ThemeToggle";

export default function Navbar({ theme, onThemeChange }) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-ink/[0.72] backdrop-blur-2xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
        <a href="#accueil" className="group flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-lg border border-white/[0.15] bg-white/[0.06] text-sm font-semibold text-platinum shadow-glow transition group-hover:border-electric/50">
            GE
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
              className="rounded-full px-4 py-2 text-sm text-white/[0.62] transition hover:bg-white/10 hover:text-white"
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
            className="whitespace-nowrap rounded-full px-3 py-2 text-xs text-white/[0.58] transition hover:bg-white/10 hover:text-white"
          >
            {item.label}
          </a>
        ))}
      </div>
    </header>
  );
}
