import test from "node:test";
import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { coreSkillFamilies, complementarySkillFamily, competencyUrl } from "../src/data/competencyRoutes.js";
import { portfolioProjects, projectMeta, evidenceId, projectUrl } from "../src/data/projectRoutes.js";
import { football, photography } from "../src/data/passions.js";
import { robotModels } from "../src/immersive/robotModels.js";

const families = [...coreSkillFamilies, complementarySkillFamily];

function checkAsset(path) {
  const file = new URL("../public" + path, import.meta.url);
  assert.ok(statSync(file).size > 0, path);
}

test("Compétences · niveaux travaillés en BUT 2 et compétence complémentaire", () => {
  assert.deepEqual(coreSkillFamilies.map(({ id, level }) => [id, level]), [
    ["concevoir", 2], ["verifier", 2], ["maintenir", 1], ["installer", 1],
  ]);
  assert.ok(coreSkillFamilies.every(family => family.objective && family.description));
  assert.equal(complementarySkillFamily.title, "Manager");
  assert.equal(complementarySkillFamily.level, undefined);
});

test("Navigation · chaque preuve renvoie à une section unique du bon projet", () => {
  for (const { id, competencies, cover } of families) {
    checkAsset(cover.src);
    for (const { code, evidence } of competencies) {
      assert.equal(competencyUrl(code), "/competences/" + id + "#competence-" + code);
      if (!evidence) continue;
      const project = portfolioProjects.find(p => p.title === evidence.projectTitle);
      assert.ok(project?.detail, evidence.projectTitle);
      const target = evidenceId(evidence.sectionTitle);
      assert.equal(project.detail.sections.filter(s => evidenceId(s.title) === target).length, 1, code);
      if (evidence.image) checkAsset(evidence.image.src);
    }
  }
});

test("Compétences · chaque savoir-faire présente un exemple et les cinq projets sont représentés", () => {
  const seen = new Set();
  const linked = new Set();
  for (const { competencies } of families) {
    for (const { code, title, label, evidence, lab, related } of competencies) {
      assert.ok(!seen.has(code), code);
      seen.add(code);
      assert.ok(title && label, code);
      assert.notEqual(Boolean(evidence), Boolean(lab), code);
      const { explanation, image, steps, table } = evidence ?? lab;
      assert.ok(explanation && (image || steps?.length || table), code);
      if (table) {
        assert.ok(table.caption && table.rows.length, code);
        for (const row of table.rows) assert.equal(row.length, table.columns.length, code);
      }
      if (image) assert.ok(image.alt && image.caption, code);
      if (lab) assert.ok(lab.context && lab.title, code);
      if (evidence) {
        linked.add(evidence.projectTitle);
        assert.ok(evidence.action, code);
      }
      if (related) assert.ok(projectMeta[related.projectTitle] && related.anchor && related.action, code);
    }
  }
  assert.equal(seen.size, 15);
  assert.deepEqual(linked, new Set(portfolioProjects.map(project => project.title)));
});

test("Navigation · les liens des robots reprennent les ancres de leur sommaire", () => {
  for (const project of portfolioProjects.filter(p => p.title.startsWith("Robot "))) {
    for (const { id, title } of project.detail.sections) {
      assert.equal(projectUrl(project, title), projectUrl(project) + "#" + id);
    }
  }
});

test("Ressources · couvertures, documents et illustrations des projets", () => {
  assert.equal(new Set(portfolioProjects.map(project => projectUrl(project))).size, portfolioProjects.length);
  for (const { title, detail } of portfolioProjects) {
    const meta = projectMeta[title];
    if (meta.image) checkAsset(meta.image);
    if (meta.previewVideo) checkAsset(meta.previewVideo);
    if (meta.bench) assert.ok(detail.documents.some(item => item.type === "DDC"), title);
    for (const item of detail?.documents ?? []) checkAsset(item.href);
    const images = [detail?.heroVisual, ...meta.coverPhotos ?? [], ...meta.gallery ?? [],
      ...detail?.visuals ?? [], ...detail?.sections.map(section => section.image) ?? []];
    for (const image of images.filter(Boolean)) {
      checkAsset(image.src);
      assert.ok(image.alt, image.src);
    }
  }
});

test("Robots · ancrage des légendes et géométrie des vues éclatées", () => {
  for (const model of Object.values(robotModels)) {
    const parts = model.parts();
    for (const id of [...model.annotationIds, ...model.focusIds]) {
      const part = parts.find(p => p.id === id);
      assert.ok(part?.label && part.anchor.every(Number.isFinite), id);
    }
    for (const { faces, shift } of parts) {
      assert.ok(shift.every(Number.isFinite));
      for (const { normal, points } of faces) {
        assert.ok(Math.abs(Math.hypot(...normal) - 1) < 1e-6);
        assert.ok(points.length >= 3 && points.every(point => point.every(Number.isFinite)));
      }
    }
  }
});

test("À propos · les deux albums, leurs aperçus et la vidéo du survol sont complets", () => {
  const photos = [...photography, ...football];
  assert.equal(photography.length, 12);
  assert.equal(football.length, 4);
  assert.equal(new Set(photos.map(photo => photo.src)).size, photos.length);
  for (const { src, preview, large, alt, caption } of photos) {
    assert.ok(alt && caption, src);
    for (const path of [src, preview, large]) checkAsset(path);
  }
  checkAsset("/passions/survol.jpg");
  checkAsset("/passions/survol.mp4");
  checkAsset("/passions/survol-apercu.mp4");
});
