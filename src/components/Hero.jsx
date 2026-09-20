import Reveal from "./Reveal";

const heroLinks = [
  {
    label: "Université de Bordeaux",
    href: "https://www.u-bordeaux.fr/",
    logo: "/logos/universite-bordeaux.svg",
    imageClass: "h-12 w-auto max-w-full",
  },
  {
    label: "Département GEII de l'IUT de Bordeaux",
    href: "https://www.iut.u-bordeaux.fr/formations/geii/",
    logo: "/logos/geii-bordeaux.png",
    imageClass: "h-11 w-auto max-w-full",
  },
  {
    label: "Profil LinkedIn de Loann Gerbore",
    href: "https://www.linkedin.com/in/loann-gerbore/?skipRedirect=true",
    logo: "/logos/linkedin.svg",
    imageClass: "h-12 w-12",
  },
];

export default function Hero() {
  return (
    <section id="accueil" className="relative min-h-screen overflow-hidden pt-36 lg:pt-28">
      <img
        src="/hero-geii.png"
        alt=""
        className="hero-image hero-image-dark absolute inset-0 h-full w-full object-cover opacity-72 transition duration-700"
      />
      <img
        src="/hero-geii-light.png"
        alt=""
        className="hero-image hero-image-light absolute inset-0 h-full w-full object-cover opacity-0 transition duration-700"
      />
      <div className="hero-overlay-side absolute inset-0 transition duration-700" />
      <div className="hero-overlay-bottom absolute inset-0 transition duration-700" />

      <div className="relative mx-auto flex min-h-[calc(100vh-7rem)] max-w-7xl items-center px-5 pb-20 sm:px-8">
        <div className="max-w-4xl">
          <Reveal>
            <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-white/[0.12] bg-white/[0.055] px-4 py-2 text-sm text-white/[0.72] backdrop-blur-xl">
              <span className="h-2 w-2 rounded-full bg-signal shadow-[0_0_18px_rgba(157,245,200,0.75)]" />
              IUT de Bordeaux - Site de Gradignan
            </div>
          </Reveal>

          <Reveal delay={100}>
            <h1 className="max-w-4xl text-5xl font-semibold tracking-tight text-white sm:text-7xl lg:text-8xl">
              Portfolio de<br />
              Loann Gerbore
            </h1>
          </Reveal>

          <Reveal delay={200}>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-white/[0.68] sm:text-xl">
              Étudiant en 2ᵉ année de BUT GEII, parcours Électricité et Maîtrise de
              l’Énergie, je recherche un stage technique de 8 à 12 semaines à
              partir d’avril 2027 dans les domaines de l’énergie et des systèmes
              industriels.
            </p>
          </Reveal>

          <Reveal delay={300}>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <a
                href="#projets"
                className="rounded-full bg-white px-6 py-3 text-center text-sm font-semibold text-ink transition hover:-translate-y-1 hover:bg-platinum hover:shadow-premium"
              >
                Voir mes projets
              </a>
              <a
                href="#competences"
                className="rounded-full border border-white/[0.16] bg-white/[0.04] px-6 py-3 text-center text-sm font-semibold text-white transition hover:-translate-y-1 hover:border-electric/50 hover:bg-white/[0.08]"
              >
                Explorer les compétences
              </a>
            </div>
          </Reveal>

          <Reveal delay={360}>
            <div className="mt-12 grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3">
              {heroLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={link.label}
                  className="hero-logo-card group flex h-[5.25rem] items-center justify-center rounded-lg px-4 py-3 transition duration-300 hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-electric/70"
                >
                  <span className="hero-logo-mark inline-flex max-w-full items-center justify-center rounded-md px-5 py-2.5">
                    <img
                      src={link.logo}
                      alt=""
                      className={`${link.imageClass} object-contain transition duration-300 group-hover:scale-[1.06]`}
                      loading="lazy"
                    />
                  </span>
                </a>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
