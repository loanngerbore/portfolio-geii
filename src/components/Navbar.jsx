import signatureLight from "./signature-light.png";
import signatureDark from "./signature-dark.png";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { navItems } from "../data/portfolio.js";
import { homeUrl, portfolioProjects, projectMeta, projectUrl } from "../data/projectRoutes.js";
import { coreSkillFamilies, complementarySkillFamily, skillUrl } from "../data/competencyRoutes.js";
import { Arrow, DisplayIcon } from "./Icons.jsx";

const shortcuts = {
  "#projets": portfolioProjects.map((project) => {
    const { label, previewOnly } = projectMeta[project.title];
    return { label, url: previewOnly ? null : projectUrl(project) };
  }),
  "#competences": [...coreSkillFamilies, complementarySkillFamily].map(family => ({
    label: family.title, url: skillUrl(family),
  })),
};

const navOrder = ["#apropos", "#projets", "#competences", "#experiences", "#contact"];
const destinations = navOrder.map((href) => navItems.find((item) => item.href === href));

export default function Navbar({ theme, onThemeChange, isHome, activeSection = "" }) {
  const [active, setActive] = useState(activeSection);
  const [hovered, setHovered] = useState(null);
  const indicated = hovered ?? active;
  const [menuOpen, setMenuOpen] = useState(false);
  const [titleVisible, setTitleVisible] = useState(isHome);
  const header = useRef(null);
  const menuToggle = useRef(null);
  const navigation = useRef(null);

  useEffect(() => {
    if (!shortcuts[hovered]) return;
    const dismiss = event => {
      if (event.key !== "Escape") return;
      const link = navigation.current.querySelector("[data-indicated]");
      if (link?.parentElement.contains(document.activeElement)) link.focus();
      setHovered(null);
    };
    document.addEventListener("keydown", dismiss);
    return () => document.removeEventListener("keydown", dismiss);
  }, [hovered]);

  useLayoutEffect(() => {
    if (!indicated) return;
    const nav = navigation.current;
    const link = nav.querySelector("[data-indicated]");
    if (!link) return;

    const align = () => {
      const { left, width } = link.getBoundingClientRect();
      if (!width) return;
      nav.style.setProperty("--nav-x", `${left - nav.getBoundingClientRect().left}px`);
      nav.style.setProperty("--nav-width", width);
    };
    align();
    const observer = new ResizeObserver(align);
    observer.observe(nav);
    observer.observe(link);
    return () => observer.disconnect();
  }, [indicated]);

  useEffect(() => {
    if (!menuOpen) return;
    navigation.current.querySelector("a")?.focus({ preventScroll: true });
    const wide = window.matchMedia("(min-width: 971px)");
    const close = () => setMenuOpen(false);
    const closeOutside = event => {
      if (!header.current.contains(event.target)) close();
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    wide.addEventListener("change", close);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      wide.removeEventListener("change", close);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!isHome) return;
    let frame = 0;
    const title = document.getElementById("home-title");
    const sections = destinations.map(({ href }) => document.getElementById(href.slice(1)));
    // Measure section boundaries only when the layout changes.
    let titleEnd, sectionStarts, pageEnd;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setTitleVisible(y < titleEnd);
      const index = y >= pageEnd ? sections.length - 1
        : sectionStarts.findLastIndex(start => y >= start);
      setActive(destinations[index]?.href ?? "");
    };
    const measure = () => {
      const y = window.scrollY;
      const offset = Math.max(100, window.innerHeight * .28);
      titleEnd = y + title?.getBoundingClientRect().bottom - header.current.getBoundingClientRect().bottom;
      sectionStarts = sections.map(section => y + section?.getBoundingClientRect().top - offset);
      pageEnd = document.documentElement.scrollHeight - window.innerHeight - 2;
      cancelAnimationFrame(frame);
      update();
    };
    const queueUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    measure();
    const observer = new ResizeObserver(measure);
    [header.current, title, title?.closest("#accueil"), ...sections, document.body]
      .forEach(element => element && observer.observe(element));
    window.addEventListener("scroll", queueUpdate, { passive: true });
    window.addEventListener("resize", measure);
    title?.addEventListener("animationend", measure);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queueUpdate);
      window.removeEventListener("resize", measure);
      title?.removeEventListener("animationend", measure);
    };
  }, [isHome]);

  return (
    <header
      ref={header}
      className="site-header"
      onKeyDown={(event) => {
        if (event.key === "Escape" && menuOpen) {
          setMenuOpen(false);
          menuToggle.current?.focus();
        }
      }}
    >
      <div className="site-wrap header-grid">
        <a className="site-brand" inert={isHome && titleVisible} href={isHome ? "#accueil" : homeUrl()} onClick={() => setMenuOpen(false)}>
          <img src={theme === "dark" ? signatureDark : signatureLight} alt="Loann Gerbore" width="509" height="192" />
        </a>
        <nav className={`site-nav${menuOpen ? " is-open" : ""}`} id="site-nav" aria-label="Navigation principale" ref={navigation}
          onPointerLeave={() => setHovered(null)}
          onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) setHovered(null);
          }}>
          {destinations.map(({ label, href }) => {
            const links = shortcuts[href];
            const expanded = !!links && hovered === href && !menuOpen;
            return (
              <div className="nav-item" key={href}>
                <a
                  href={isHome ? href : homeUrl(href.slice(1))}
                  aria-current={active === href && isHome ? "location" : undefined}
                  aria-expanded={links && !menuOpen ? expanded : undefined}
                  data-active={active === href ? "true" : undefined}
                  data-indicated={indicated === href ? "true" : undefined}
                  onPointerEnter={event => {
                    if (event.pointerType === "mouse") setHovered(href);
                  }}
                  onFocus={event => {
                    if (event.target.matches(":focus-visible")) setHovered(href);
                  }}
                  onClick={() => { setMenuOpen(false); setHovered(null); }}
                >
                  {label}
                </a>
                {expanded && (
                  <div className="nav-dropdown">
                    <ul aria-label={label}>
                      {links.map(({ label: name, url }, index) => {
                        const number = <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>;
                        return (
                          <li key={name}>
                            {url ? (
                              <a href={url} onClick={() => setHovered(null)}>
                                {number}{name}<Arrow direction="diagonal" size={16} />
                              </a>
                            ) : (
                              <div className="nav-upcoming">
                                {number}{name}<small>En cours</small>
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </nav>
        <div className="site-utilities">
          <button
            className="icon-button theme-control"
            type="button"
            onClick={() => onThemeChange(theme === "dark" ? "light" : "dark")}
            aria-label={theme === "dark" ? "Activer le thème clair" : "Activer le thème sombre"}
            title={theme === "dark" ? "Activer le thème clair" : "Activer le thème sombre"}
          >
            <DisplayIcon dark={theme === "dark"} />
          </button>
          <a className="cv-link" href="/CV-Loann-Gerbore.pdf" target="_blank" rel="noreferrer" aria-label="Ouvrir mon CV (PDF, nouvel onglet)">
            <span>CV</span><Arrow direction="diagonal" size={16} />
          </a>
          <button
            type="button"
            className="icon-button menu-button"
            aria-expanded={menuOpen}
            aria-controls="site-nav"
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            ref={menuToggle}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
