import { publishWallE } from "./publication.js";
import { projects } from "./portfolio.js";

const miniSumo = {
  detail: {
    sections: [
      { id: "banc", title: "Simulation" },
      { id: "strategie", title: "Stratégie" },
      { id: "exploration", title: "Robot 3D" },
      { id: "carte", title: "Carte" },
      { id: "dossier", title: "Essais" },
      { id: "contribution", title: "Mon rôle" },
      { id: "documentation", title: "Documents" },
      { id: "combat", title: "Tournoi" },
    ],
  },
  title: "Robot Mini-Sumo",
  category: "Robotique",
  description: "Avec Darren, j’ai conçu sous KiCad la carte électronique de notre robot autonome, vainqueur du tournoi de fin de projet.",
  metrics: [],
};

const wallE = {
  detail: {
    sections: [
      { id: "banc", title: "Gestes" },
      { id: "atelier", title: "Habillage" },
      { id: "exploration", title: "Robot 3D" },
      { id: "carte", title: "Électronique" },
      { id: "dossier", title: "Puissance" },
      { id: "contribution", title: "Mon rôle" },
      { id: "documentation", title: "Documents" },
    ],
  },
  title: "Robot WALL·E",
  category: "AOP · Projet tutoré",
  description: "Pour les portes ouvertes du GEII, nous construisons un WALL·E habillé de cartes électroniques de récupération. L’habillage et les chenilles sont terminés. Nous préparons l’intégration des yeux à LED.",
  metrics: [],
};

export const projectMeta = {
  "Robot Mini-Sumo": {
    slug: "robot-mini-sumo",
    cardCategory: "Projet semestre 3",
    label: "Robot Mini-Sumo",
    image: "/v2/cybercv/mini-sumo.jpg",
    previewVideo: "/v2/cybercv/mini-sumo-hover.mp4",
    imageAlt: "Prototype Mini-Sumo câblé sur le banc d’essai",
    imageCaption: "Prototype sur le banc d’essai · Extrait du CyberCV",
    imageKind: "photo",
    accent: "#becfea",
  },
  "Projet Kart à Hélice": {
    slug: "kart-a-helice",
    cardCategory: "Projet semestre 2",
    bench: { id: "kart", cta: "Piloter le kart", summary: "Maquette 3D · Commande infrarouge" },
    label: "Kart à Hélice",
    image: "/v2/kah/kart.jpg",
    imageAlt: "Prototype du Kart à Hélice sur un établi, avec la plaque de l’équipe Les Héliboss",
    imageCaption: "Prototype du Kart à Hélice · Les Héliboss",
    imageKind: "photo",
    accent: "#d6aa91",
  },
  "Robot WALL·E": {
    slug: "robot-wall-e",
    cardCategory: "Projet tutoré",
    previewOnly: !publishWallE,
    label: "Robot WALL·E",
    coverPhotos: [
      {
        src: "/walle/atelier.jpg",
        alt: "WALL·E en atelier à Gradignan, avec ses cartes collées sur le flanc et ses chenilles terminées",
      },
      {
        src: "/walle/chenille.jpg",
        alt: "Cartes du flanc collées, bande noire à crampons et trois engrenages gris sur le côté de la chenille",
      },
    ],
    imageCaption: "Atelier GEII",
    imageKind: "photo",
    summary: "Simulation de gestes · Robot en 3D",
    accent: "#c4a797",
  },
  "Projet Thermomètre de bain": {
    slug: "thermometre-de-bain",
    cardCategory: "Projet semestre 1",
    bench: { id: "thermometer", cta: "Tester le circuit", summary: "Circuit interactif · Diagnostic" },
    label: "Thermomètre de bain",
    image: "/v2/tdb/thermometre.jpg",
    imageAlt: "Banc d’essai du thermomètre de bain vu de dessus, avec deux cartes électroniques et un écran allumé",
    imageCaption: "Thermomètre de bain sur le banc d’essai",
    imageKind: "photo",
    accent: "#a1c0cf",
  },
  "Projet Arduino": {
    slug: "arduino",
    cardCategory: "Projet semestre 2",
    label: "Piano Tiles sur Arduino",
    summary: "Écran tactile · Démonstration interactive",
    gallery: [{
      src: "/arduino/partie-5.jpg",
      alt: "Cinq points affichés en rouge sur l’écran du prototype",
      caption: "5 points",
    }],
    coverPhotos: [
      {
        src: "/v2/arduino/menu.jpg",
        alt: "Menu de démarrage du prototype signé Loann Gerbore, GEII",
        caption: "Menu",
      },
      {
        src: "/v2/arduino/partie.jpg",
        alt: "Quatre blocs noirs au début d’une partie sur l’écran tactile",
        caption: "Départ",
      },
      {
        src: "/v2/arduino/reussite.jpg",
        alt: "Écran vert « BIEN JOUE » au passage des dix points",
        caption: "10 points",
      },
      {
        src: "/v2/arduino/defaite.jpg",
        alt: "Écran rouge « PERDU » avec un score de quatorze points",
        caption: "14 points",
      },
    ],
    accent: "#bbbad8",
  },
};

export const portfolioProjects = [
  miniSumo,
  projects[0],
  wallE,
  ...projects.slice(1),
];

export function evidenceId(sectionTitle) {
  return `preuve-${sectionTitle.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
}

export function projectUrl(project, sectionTitle) {
  const path = `/projets/${projectMeta[project.title].slug}`;
  if (!sectionTitle) return path;
  const section = project.detail.sections.find(item => item.title === sectionTitle);
  return path + "#" + (section?.id ?? evidenceId(sectionTitle));
}

export function homeUrl(anchor) {
  return anchor ? `/#${anchor}` : "/";
}
