import { competencyFamilies } from "./portfolio.js";

const covers = {
  concevoir: {
    src: "/v2/competences/concevoir.jpg",
    alt: "Loann travaille au routage d’une carte dans KiCad",
    caption: "Routage d’une carte dans KiCad · Extrait du CyberCV",
  },
  verifier: {
    src: "/v2/competences/verifier.jpg",
    alt: "Réglage d’un oscilloscope sur un banc de TP",
    caption: "Réglage d’un oscilloscope en TP · Extrait du CyberCV",
  },
  maintenir: {
    src: "/v2/competences/drive-maintenir.jpg",
    alt: "Multimètres, oscilloscope et câbles sur le banc du TP de hacheur quatre quadrants",
    caption: "Illustration · Banc de TP sur le hacheur quatre quadrants",
    position: "center 28%",
  },
  installer: {
    src: "/v2/competences/drive-installer.jpg",
    alt: "Variateur de vitesse, arrêt d’urgence et bornier raccordés sur le banc de TP",
    caption: "Variateur du banc de TP · Essai décrit en démarrage direct",
    position: "center 16%",
  },
  manager: {
    src: "/v2/wall-e/cartes.jpg",
    alt: "Cartes électroniques de récupération disposées pour le projet WALL·E",
    caption: "Cartes de récupération du projet d’équipe WALL·E",
  },
};

const familiesById = new Map(
  competencyFamilies.map((family) => [family.id, {
    ...family,
    cover: covers[family.id],
  }]),
);

export const coreSkillFamilies = ["concevoir", "verifier", "maintenir", "installer"].map((id) => familiesById.get(id));
export const complementarySkillFamily = familiesById.get("manager");

const familyByCode = new Map(
  [...familiesById.values()].flatMap((family) =>
    family.competencies.map(({ code }) => [code, family]),
  ),
);

export function skillUrl(family) {
  return `/competences/${family.id}`;
}

export function skillFamilyFromPath(pathname) {
  const match = pathname.match(/^\/competences\/([^/]+)$/);
  return match ? familiesById.get(match[1]) : undefined;
}

export function competencyUrl(code) {
  const family = familyByCode.get(code);
  return family ? `${skillUrl(family)}#competence-${code}` : undefined;
}
