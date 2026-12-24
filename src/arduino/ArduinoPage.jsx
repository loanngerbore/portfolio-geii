import ProjectContents from "../components/ProjectContents.jsx";
import { useRef, useState } from "react";
import { competencyUrl } from "../data/competencyRoutes.js";
import { projectMeta } from "../data/projectRoutes.js";
import { Arrow } from "../components/Icons.jsx";
import ImageLightbox from "../components/ImageLightbox.jsx";
import TouchBench from "./TouchBench.jsx";
import "../components/project-page.css";
import "./arduino.css";

const meta = projectMeta["Projet Arduino"];
const [menu, start, milestone, loss] = meta.coverPhotos;
const photos = [menu, start, ...meta.gallery, milestone, loss];

function Photo({ image, open, eager = false }) {
  const num = String(photos.indexOf(image) + 1).padStart(2, "0");
  return (
    <figure className="case-media case-media-photo">
      <button type="button" onClick={event => open(image, event)} aria-haspopup="dialog"
        aria-label={"Agrandir · " + image.alt}>
        <img src={image.src} alt={image.alt} width="768" height="1024" loading={eager ? "eager" : "lazy"}/>
        <span className="case-media-icon" aria-hidden="true">+</span>
      </button>
      <figcaption>Fig. {num} / {image.caption}</figcaption>
    </figure>
  );
}

const sections = [
  { id: "banc", title: "Jeu interactif" },
  { id: "programme", title: "Programme" },
  { id: "preuve-verification-et-difficultes", title: "Résultats" },
  { id: "dossier", title: "Documents" },
];

function Intro({ detail, open }) {
  return (
    <header className="case-intro" aria-labelledby="project-title" id="preuve-contexte-de-l-aop">
      <div className="site-wrap case-intro-inner">
        <a className="case-return" href="/#projets"><span aria-hidden="true">←</span> Tous les projets</a>
        <div className="case-intro-grid has-cover">
          <div className="case-intro-copy">
            <p className="tft-label">Projet 05 / Activité d’ouverture et de personnalisation</p>
            <h1 id="project-title">Piano Tiles<br/> sur Arduino<span>.</span></h1>
            <p className="case-intro-description">{detail.summary}</p>
            <div className="case-intro-actions">
              <a className="case-action" href="#banc">Tester l’écran <Arrow direction="down" size={17}/></a>
              <a className="case-action case-action-secondary" href="#programme">Voir le code <Arrow direction="diagonal" size={16}/></a>
            </div>
          </div>
          <div className="case-cover-strip" role="group" aria-label="Le prototype au démarrage">
            <Photo image={menu} open={open} eager/>
            <Photo image={start} open={open} eager/>
          </div>
        </div>
      </div>
    </header>
  );
}

function Program({ source }) {
  return (
    <section className="tft-program site-wrap" id="programme" aria-labelledby="program-title">
      <div id="preuve-programmation">
        <p className="tft-label">02 / Programmation · C++</p>
        <h2 id="program-title">Du doigt au pixel<span>.</span></h2>
        <p className="tft-copy">Sur mon montage, les axes du tactile et de l’affichage sont croisés. J’ai affiché les valeurs brutes dans le moniteur série, puis utilisé <code>map()</code> pour les convertir en pixels. L’axe horizontal change aussi de sens.</p>
        <p className="tft-copy">Quatre nombres suffisent pour placer les blocs, un par ligne. Le dernier, <code>tab[3]</code>, donne la colonne à viser. Il me reste à vérifier si le doigt se trouve dans ce rectangle de 60 × 80 pixels.</p>
      </div>
      <figure className="tft-code ink-sheet">
        <figcaption><span>PianoTiles.ino</span><span>loop()</span></figcaption>
        <pre><code>
          <span className="tft-comment">// Lecture du tactile</span>{"\n"}
          <b>TSPoint</b> p = ts.getPoint();{"\n\n"}
          <span className="tft-comment">// Conversion en pixels</span>{"\n"}
          <b>int</b> y = <em>map</em>(p.x, 130, 945, 0, 320);{"\n"}
          <b>int</b> x = <em>map</em>(p.y, 900, 120, 0, 240);
        </code></pre>
        <a href={source.href} download={source.filename}>Télécharger le programme <Arrow direction="down" size={17}/></a>
      </figure>
    </section>
  );
}

const observations = [
  "À chaque point, je décale les trois premières lignes vers le bas. Le programme tire au sort la nouvelle colonne du haut.",
  "À 10 points, l’écran passe au vert pendant une seconde. La partie reprend ensuite avec le même score.",
  "Ici, j’ai manqué la case après 14 points. Le score reste affiché deux secondes sur fond rouge avant le retour au menu.",
];

function Results({ open }) {
  return (
    <section className="site-wrap tft-results" id="preuve-verification-et-difficultes" aria-labelledby="results-title">
      <p className="tft-label">03 / Essais sur le prototype</p>
      <h2 id="results-title">De 5 à 14 points<span>.</span></h2>
      <div className="tft-triptych">
        {photos.slice(2).map((image, index) => (
          <div key={image.src}>
            <Photo image={image} open={open}/>
            <p className="tft-copy">{observations[index]}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Documents({ documents }) {
  return (
    <section className="site-wrap tft-docs" id="dossier" aria-labelledby="docs-title">
      <h3 id="docs-title">Documents du projet</h3>
      <ul className="case-links" id="preuve-valorisation-et-apports">
        {documents.map(({ title, href, type, filename, description }) =>
          <li key={href}>
            <a href={href} target={filename ? undefined : "_blank"} rel="noreferrer" download={filename}>
              <span className="case-eyebrow">{type}</span>
              <strong>{title}</strong>
              <span>{description}</span>
              <span className="case-link-icon" aria-hidden="true">{filename ? "↓" : "↗"}</span>
            </a>
          </li>)}
      </ul>
      <div className="tft-skills">
        <a href={competencyUrl("C.1")}>Concevoir <Arrow direction="diagonal" size={16}/></a>
        <a href={competencyUrl("V.1")}>Vérifier <Arrow direction="diagonal" size={16}/></a>
        <a href={competencyUrl("G.4")}>Manager <Arrow direction="diagonal" size={16}/></a>
      </div>
    </section>
  );
}

export default function ArduinoPage({ project: { detail } }) {
  const [active, setActive] = useState(null);
  const trigger = useRef(null);
  function open(image, event) {
    trigger.current = event.currentTarget;
    setActive(image);
  }
  return (
    <article className="project-page arduino" data-project={meta.slug} style={{ "--cover-transition": "photo-" + meta.slug }}>
      <Intro detail={detail} open={open}/>
      <ProjectContents sections={sections} />
      <TouchBench/>
      <Program source={detail.documents[1]}/>
      <Results open={open}/>
      <Documents documents={[...detail.documents, ...detail.links]}/>
      <div className="site-wrap case-end">
        <a className="case-return" href="/#projets"><span aria-hidden="true">←</span> Tous les projets</a>
      </div>
      {active && <ImageLightbox images={photos} image={active} onClose={() => {
        setActive(null);
        trigger.current?.focus({ preventScroll: true });
      }}/>}
    </article>
  );
}
