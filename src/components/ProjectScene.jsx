import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { chapterProgress, createGuidedOrbit, modelStarts, sumoStarts, zoomEnd } from "../immersive/navigation.js";
import Orbit from "./Orbit.jsx";
import "./project-scene.css";

const MOTION_QUERY = "(prefers-reduced-motion: reduce), (max-height: 575px)";

function subscribeToMotion(callback) {
  const media = window.matchMedia(MOTION_QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

const getReducedMotion = () => window.matchMedia(MOTION_QUERY).matches;

const modelChapters = {
  miniSumo: [
    { label: "Profil", title: "Le robot assemblé", description: "La rampe noire affleure le sol. Deux capteurs Sharp regardent vers l’avant. Sur le prototype, le troisième surveille le côté droit." },
    { label: "Rotation", title: "Un tour complet", description: "Deux motoréducteurs GM3 entraînent les roues. En variant leur vitesse, l’UNO peut faire décrire une courbe au robot." },
    { label: "Éclaté", title: "Pièce par pièce", source: "D’après photos · lest schématisé", description: "Le boîtier vissé sous le châssis maintient le lest près du sol. Cette position abaisse le centre de gravité du robot." },
    { label: "Détail", title: "Au niveau de la carte", description: "Le shield se détache de l’UNO. Sa géométrie vient du fichier KiCad V2.2. Sur le banc filmé, la carte d’essai reste à côté du châssis." },
    { label: "Cuivre", title: "Sous le cuivre" },
  ],
};

function imageChapter(label, title, description, image, framing = "landscape") {
  return { label, title, description, image, framing };
}

function getStory(project) {
  const { title, detail } = project;

  if (title === "Robot Mini-Sumo") {
    return { kind: "miniSumo", source: "Maquette 3D d’après photos", chapters: modelChapters.miniSumo };
  }

  if (!detail) return null;

  if (title === "Projet Kart à Hélice") {
    const [, design, processing, verification] = detail.sections;
    return {
      source: "Extraits des dossiers du projet",
      chapters: [
        imageChapter("Architecture", "De la commande à l’action", "L’architecture du récepteur relie la réception infrarouge, le traitement embarqué et les actionneurs.", detail.heroVisual),
        imageChapter("Carte", "Implanter l’émetteur", "Le plan de la carte situe les composants de la télécommande et leur encombrement.", design.image),
        imageChapter("Traitement", "Décoder la trame", "L’algorigramme suit les décisions du récepteur jusqu’à la commande des actionneurs.", processing.image),
        imageChapter("Schéma", "Vérifier sur le schéma", "Le schéma détaillé du récepteur sert de base à la fabrication et aux vérifications.", verification.image),
      ],
    };
  }

  return null;
}

const modelPreviews = [0, 0.31, 0.73, 1];
const imageStarts = [0, 1 / 3, 2 / 3, 1];
const clamp = (value) => Math.min(1, Math.max(0, value));

function renderImages(frames, progress) {
  const position = progress * (frames.length - 1);

  frames.forEach((frame, index) => {
    const offset = position - index;
    const opacity = 1 - clamp((Math.abs(offset) - 0.32) / 0.36);
    const scale = 1 + clamp(Math.abs(offset)) * 0.09;
    const translate = Math.max(-1, Math.min(1, offset)) * -20;
    frame.style.opacity = opacity.toFixed(3);
    frame.style.transform = `translate3d(${translate}px, 0, 0) scale(${scale})`;
  });
}

// End the camera move before changing the caption. The last part of the
// pinned travel is shared equally by the five functions of the PCB.
const copperStart = .64;
const circuitAt = (index,count) => copperStart + (1-copperStart)*(index+.5)/count;
const sumoPreviews = [0,.31*zoomEnd,.73*zoomEnd,zoomEnd+.012,circuitAt(0,5)];

function Story({ config, onOpen, inspector }) {
  const { kind, source, chapters } = config;
  const reducedMotion = useSyncExternalStore(subscribeToMotion, getReducedMotion, () => true);
  const [displayedChapter, setDisplayedChapter] = useState(0);
  const [unavailable, setUnavailable] = useState(false);
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const frameListRef = useRef(null);
  const manualChapterRef = useRef(0);
  const requestDrawRef = useRef(null);
  const boardUI = useRef(inspector);
  const hasBoard = !!inspector;
  const starts = hasBoard ? sumoStarts : modelStarts;
  const orbit = useRef(createGuidedOrbit(hasBoard ? -.42 : -.33, hasBoard ? .55 : .39, starts.slice(2, 4)));
  const previews = hasBoard ? sumoPreviews : kind ? modelPreviews : imageStarts;
  const inspecting = hasBoard && displayedChapter === 4;

  useEffect(() => {
    boardUI.current = inspector;
    if (inspector) requestDrawRef.current?.();
  }, [inspector]);

  function turn(dx, dy) {
    orbit.current.turn(dx, dy);
    requestDrawRef.current?.();
  }

  function recenter() {
    orbit.current.reset();
    requestDrawRef.current?.();
  }

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const frames = Array.from(frameListRef.current?.children ?? []);
    let active = true;
    let inRange = true;
    let renderer;
    let request = 0;
    let lastProgress = -1;
    let lastChapter = -1;
    let redraw = true;
    let flip = 0, plan = 0, wiring = 1, previousTime = 0, lastCircuit = -1;
    let previousTrack, changedAt = 0;

    const draw = (time) => {
      request = 0;
      const travel = Math.max(1, section.offsetHeight - stage.offsetHeight);
      const top = parseFloat(window.getComputedStyle(stage).top) || 0;
      const scrollProgress = clamp((top - section.getBoundingClientRect().top) / travel);
      const target = reducedMotion ? previews[manualChapterRef.current] : scrollProgress;
      if (target === lastProgress && !redraw) return;

      lastProgress = target;
      redraw = orbit.current.follow(target, time, reducedMotion);
      if (redraw) schedule();
      const progress = orbit.current.position;
      const motion = hasBoard ? clamp(progress/zoomEnd) : progress;
      const { index: nextChapter, fill } = kind ? chapterProgress(progress, starts)
        : { index: Math.round(progress * (chapters.length - 1)), fill: progress };
      stage.style.setProperty("--story-progress", String(fill));

      const angle = orbit.current.offset;
      let board;
      if (hasBoard) {
        const ui = boardUI.current;
        const alpha = nextChapter === 4 ? 1 : 0;
        stage.style.setProperty("--copper",String(alpha));
        if (!reducedMotion) {
          const index = Math.min(ui.count-1,Math.floor(clamp((progress-copperStart)/(1-copperStart))*ui.count));
          if (index !== lastCircuit) ui.select(index);
          lastCircuit = index;
        }
        const aligning = orbit.current.alignBoard(ui.back, ui.plan, time, reducedMotion);
        const target = ui.back ? 1 : 0;
        const topDown = ui.plan ? 1 : 0;
        const elapsed = Math.min(50,time-previousTime);
        previousTime = time;
        // A short drag must finish the fade even if the pointer stops.
        const wired = angle.yaw === 0 && angle.pitch === 0 ? 1 : 0;
        const fadeStep = reducedMotion ? 1 : elapsed/180;
        wiring += Math.sign(wired-wiring)*Math.min(fadeStep,Math.abs(wired-wiring));
        const step = reducedMotion ? 1 : elapsed/540;
        flip += Math.sign(target-flip)*Math.min(step,Math.abs(target-flip));
        plan += Math.sign(topDown-plan)*Math.min(step,Math.abs(topDown-plan));
        if (previousTrack !== ui.track) {
          changedAt = previousTrack && ui.track && !reducedMotion ? time : 0;
          previousTrack = ui.track;
        }
        const reveal = changedAt ? clamp((time-changedAt)/220) : 1;
        board = { wiring: wiring*wiring*(3-2*wiring),
          plan: plan*plan*(3-2*plan), flip: flip*flip*(3-2*flip), track: ui.track,
          pins: ui.pins.current, highlight: ui.track ? alpha*reveal : 0 };
        stage.style.setProperty("--pins",Math.abs(Math.cos(board.flip*Math.PI)).toFixed(3));
        if (aligning || flip !== target || plan !== topDown || wiring !== wired || reveal < 1) {
          redraw = true;
          schedule();
        }
      }
      renderer?.draw(motion, angle, board, orbit.current);
      if (frames.length) renderImages(frames, progress);

      if (!reducedMotion && nextChapter !== lastChapter) {
        lastChapter = nextChapter;
        manualChapterRef.current = nextChapter;
        setDisplayedChapter(nextChapter);
      }
    };

    const schedule = () => {
      if (!request && inRange) request = window.requestAnimationFrame(draw);
    };

    const resize = () => {
      redraw = true;
      schedule();
    };

    const visibility = new IntersectionObserver(([entry]) => {
      inRange = entry.isIntersecting;
      schedule();
    }, { rootMargin: "200px 0px" });
    visibility.observe(section);

    const size = new ResizeObserver(resize);
    size.observe(stage);
    if (!reducedMotion) window.addEventListener("scroll", schedule, { passive: true });

    let modelVisibility;
    if (kind) {
      // Model geometry and renderer are loaded near the stage rather than with the page shell.
      modelVisibility = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        modelVisibility.disconnect();
        Promise.all([
          import("../immersive/renderRobot.js"),
          hasBoard ? import("../rms/board3d.js").then(m => m.loadBoard()) : null,
        ]).then(([{ createRobotRenderer }, board]) => {
            if (!active) return;
            renderer = createRobotRenderer(canvasRef.current, kind, board);
            if (!renderer) setUnavailable(true);
            resize();
          })
          .catch(() => {
            if (active) setUnavailable(true);
          });
      }, { rootMargin: "500px 0px" });
      modelVisibility.observe(section);
    }

    requestDrawRef.current = resize;
    schedule();
    return () => {
      active = false;
      requestDrawRef.current = null;
      renderer?.dispose();
      modelVisibility?.disconnect();
      visibility.disconnect();
      size.disconnect();
      window.removeEventListener("scroll", schedule);
      window.cancelAnimationFrame(request);
    };
  }, [chapters.length, kind, reducedMotion, previews, hasBoard, starts]);

  function scrollToProgress(progress, behavior) {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const top = parseFloat(window.getComputedStyle(stage).top) || 0;
    const start = section.getBoundingClientRect().top + window.scrollY - top;
    window.scrollTo({ top: start + (section.offsetHeight - stage.offsetHeight) * progress, behavior });
  }

  useEffect(() => {
    if (!hasBoard) return;
    const { goToCircuit, count } = boardUI.current;
    goToCircuit.current = index => {
      if (!reducedMotion) scrollToProgress(circuitAt(index,count),"instant");
    };
    return () => { goToCircuit.current = null; };
  }, [hasBoard,reducedMotion]);

  const jumpToChapter = (index) => {
    recenter();
    if (reducedMotion) {
      manualChapterRef.current = index;
      setDisplayedChapter(index);
      requestDrawRef.current?.();
      return;
    }

    scrollToProgress(previews[index],"smooth");
  };

  useEffect(() => {
    if (!hasBoard || !reducedMotion) return;
    const locate = () => {
      if (window.location.hash === "#carte") jumpToChapter(4);
      if (window.location.hash === "#exploration") jumpToChapter(0);
    };
    locate();
    window.addEventListener("hashchange",locate);
    return () => window.removeEventListener("hashchange",locate);
  }, [hasBoard,reducedMotion]);

  const current = chapters[inspecting ? 3 : displayedChapter];

  return (
    <section
      id="exploration"
      className="project-scene"
      aria-label="Exploration visuelle du projet"
      data-scene-kind={kind || "archive"}
      ref={sectionRef}
    >
      <div className="project-scene__stage" ref={stageRef} data-chapter={displayedChapter}>
        <div className="project-scene__inner site-wrap">
          <div className="project-scene__context" inert={inspecting || undefined}>
            <div className="project-scene__source"><span aria-hidden="true" />{hasBoard && displayedChapter >= 3 ? "Shield EQ32 · KiCad V2.2" : current.source ?? source}</div>
            <div className="project-scene__text" key={current.title}>
              <h2>{current.title}</h2>
              <p>{current.description}</p>
            </div>
            <p className="project-scene__instruction">
              {kind ? "Glisser pour pivoter" : reducedMotion ? "Choisissez une vue." : "Défilez pour explorer."}
            </p>
          </div>

          {inspector && <div className="rms-copper ink-sheet" inert={!inspecting}>
            {inspector.header}
            {inspector.description}
          </div>}
          <div className="project-scene__viewer" data-orbit-frame={kind}>
            {kind ? (
              <>
                {!unavailable && (
                  <Orbit label="Orientation du modèle" onTurn={turn} onReset={recenter}
                    controller={orbit} free={hasBoard && displayedChapter >= 3} redraw={() => requestDrawRef.current?.()}>
                    <canvas
                      ref={canvasRef}
                      role="img"
                      aria-label={inspecting ? "Shield KiCad EQ32 V2.2 en 3D" : `Vue de démonstration du modèle 3D. ${current.title}.`}
                    />
                  </Orbit>
                )}
                {inspector && <div className="rms-overlays ink-sheet" inert={!inspecting}>{inspector.overlay}</div>}
                {unavailable && <p className="project-scene__fallback">Rendu 3D indisponible sur cet appareil.</p>}
              </>
            ) : (
              <>
                <div className="project-scene__frames" ref={frameListRef}>
                  {chapters.map(({ image, framing }, index) => (
                    <figure
                      className={`project-scene__frame project-scene__frame--${framing}`}
                      key={image.src}
                      aria-hidden={displayedChapter !== index}
                      data-initial={index === 0 || undefined}
                    >
                      <img src={image.src} alt={image.alt} loading="lazy" decoding="async" />
                    </figure>
                  ))}
                </div>
                <button type="button" className="project-scene__zoom" aria-haspopup="dialog"
                  aria-label={`Examiner le visuel · ${current.image.alt}`}
                  onClick={event => onOpen(current.image, event)}>
                  <span className="case-media-icon" aria-hidden="true">+</span>
                </button>
              </>
            )}
          </div>

          <div className="project-scene__control">
            <div className="project-scene__progress" aria-hidden="true"><span /></div>
            <ol className="project-scene__chapters" aria-label="Choisir une étape de l’exploration">
              {chapters.map(({ label }, index) => (
                <li key={label}>
                  <button
                    type="button"
                    aria-pressed={displayedChapter === index}
                    onClick={() => jumpToChapter(index)}
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
      {inspector && <div className="rms-copper-anchor" id="carte" tabIndex={-1}
        style={{ "--anchor": previews[4] }} aria-label="Sous le cuivre" />}
    </section>
  );
}

export default function ProjectScene({ project, onOpen, inspector }) {
  const story = getStory(project);
  return story ? <Story key={project.title} config={story} onOpen={onOpen} inspector={inspector} /> : null;
}
