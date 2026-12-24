import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import About from "./components/About.jsx";
import Contact from "./components/Contact.jsx";
import Experience from "./components/Experience.jsx";
import Hero from "./components/Hero.jsx";
import Navbar from "./components/Navbar.jsx";
import Projects from "./components/Projects.jsx";
import Skills from "./components/Skills.jsx";
import { Arrow } from "./components/Icons.jsx";
import { competencyUrl, skillFamilyFromPath } from "./data/competencyRoutes.js";
import { homeUrl, portfolioProjects, projectMeta } from "./data/projectRoutes.js";

const ProjectPage = lazy(() => import("./components/ProjectPage.jsx"));
const MiniSumoPage = lazy(() => import("./rms/MiniSumoPage.jsx"));
const KartPage = lazy(() => import("./kah/KartPage.jsx"));
const ThermometerPage = lazy(() => import("./tdb/ThermometerPage.jsx"));
const ArduinoPage = lazy(() => import("./arduino/ArduinoPage.jsx"));
const SkillPage = lazy(() => import("./components/SkillPage.jsx"));
const themePreferenceKey = "portfolio-theme-preference";

function getTheme() {
  try {
    return window.localStorage.getItem(themePreferenceKey) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

function getAnchor() {
  const anchor = window.location.hash.slice(1);
  try {
    return decodeURIComponent(anchor);
  } catch {
    return anchor;
  }
}

function useCoverFade() {
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    if (!motion.matches) return;

    // Lazy routes may mount after the browser has captured the new page.
    // Soften the actual image load without delaying navigation or the text.
    const covers = document.querySelectorAll(".case-intro-grid img, .skill-page-image-surface img");
    const showCover = ({ target }) => {
      if (!motion.matches || window.location.hash) return;
      target.animate?.([
        { opacity: .78, scale: ".985" },
        { opacity: 1, scale: "1" },
      ], { duration: 320, easing: "ease-out" });
    };
    covers.forEach(target => {
      if (target.complete) showCover({ target });
      else target.addEventListener("load", showCover, { once: true });
    });

    return () => {
      covers.forEach(target => target.removeEventListener("load", showCover));
    };
  }, []);
}

function RestoreAnchor({ anchor }) {
  useCoverFade();
  const initial = useRef(true);
  useEffect(() => {
    // Let native in-page links handle their own scrolling. On a direct URL
    // React may have mounted the destination after the browser looked for it.

    const frame = requestAnimationFrame(() => {
      const justMounted = initial.current;
      initial.current = false;
      if (!anchor) return;
      const target = document.getElementById(anchor);
      if (!target || document.querySelector("dialog[open]")) return;

      if (justMounted) target.scrollIntoView({ behavior: "instant" });
      if (!target.matches("a, button, input, select, textarea, [tabindex]")) {
        target.tabIndex = -1;
      }
      target.focus({ preventScroll: true });
    });

    return () => cancelAnimationFrame(frame);
  }, [anchor]);

  return null;
}

function Footer({ isHome }) {
  return (
    <footer className="site-footer ink-sheet">
      <div className="site-wrap footer-grid">
        <p>Loann Gerbore <span>·</span> Portfolio <span>·</span> Bordeaux</p>
        <a href={isHome ? "#accueil" : homeUrl()}>
          {isHome ? "Retour en haut" : "Retour à l’accueil"} <Arrow direction="diagonal" size={16} />
        </a>
      </div>
    </footer>
  );
}

export default function App() {
  const [theme, setTheme] = useState(getTheme);
  const [anchor, setAnchor] = useState(getAnchor);
  const pathname = window.location.pathname.replace(/\/$/, "");
  const isHome = pathname === "";
  const requested = portfolioProjects.find((item) => pathname === `/projets/${projectMeta[item.title].slug}`);
  const previewOnly = requested && projectMeta[requested.title].previewOnly;
  const project = previewOnly ? null : requested;
  useLayoutEffect(() => {
    if (previewOnly) window.location.replace(homeUrl("projets"));
  }, [previewOnly]);
  const slug = project && projectMeta[project.title].slug;
  const Project = {
    "robot-mini-sumo": MiniSumoPage,
    "kart-a-helice": KartPage,
    "thermometre-de-bain": ThermometerPage,
    "arduino": ArduinoPage,
  }[slug] ?? ProjectPage;
  const family = skillFamilyFromPath(pathname);
  const legacyCode = isHome ? anchor.match(/^competence-(.+)$/)?.[1] : undefined;
  const legacySkillUrl = competencyUrl(legacyCode);
  const pageTitle = family?.title ?? (project && projectMeta[project.title].label);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      "content",
      theme === "light" ? "#f7f7f4" : "#17181a",
    );
  }, [theme]);

  function changeTheme(nextTheme) {
    setTheme(nextTheme);
    try {
      window.localStorage.setItem(themePreferenceKey, nextTheme);
    } catch {
      // The session theme still works if browser storage is disabled.
    }
  }

  useEffect(() => {
    const onHashChange = () => setAnchor(getAnchor());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    if (legacySkillUrl) window.location.replace(legacySkillUrl);
  }, [legacySkillUrl]);

  useEffect(() => {
    document.title = pageTitle ? `${pageTitle} — Loann Gerbore` : "Loann Gerbore — Portfolio GEII";
  }, [pageTitle]);

  return (
    <>
      <a className="skip-link" href="#contenu">Aller au contenu</a>
      <Navbar theme={theme} onThemeChange={changeTheme} isHome={isHome} activeSection={family ? "#competences" : project ? "#projets" : ""} />
      <main id="contenu" tabIndex={-1}>
        {isHome && !legacySkillUrl && (
          <>
            <Hero />
            <About />
            <Projects />
            <Skills />
            <Experience />
            <Contact />
            <RestoreAnchor anchor={anchor} />
          </>
        )}

        {project && (
          <Suspense fallback={<p className="site-wrap route-message" role="status">Chargement du projet…</p>}>
            <Project project={project} />
            <RestoreAnchor anchor={anchor} />
          </Suspense>
        )}

        {family && (
          <Suspense fallback={<p className="site-wrap route-message" role="status">Chargement de la compétence…</p>}>
            <SkillPage family={family} />
            <RestoreAnchor anchor={anchor} />
          </Suspense>
        )}

        {!isHome && !previewOnly && !project && !family && (
          <div className="site-wrap route-message">
            <h1>Page introuvable</h1>
            <a className="button-primary" href={homeUrl("projets")}>Voir les projets <Arrow /></a>
          </div>
        )}
      </main>
      <Footer isHome={isHome} />
    </>
  );
}
