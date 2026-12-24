import ProjectContents from "../components/ProjectContents.jsx";
import { useReducer, useRef, useState } from "react";
import { projectMeta } from "../data/projectRoutes.js";
import ImageLightbox from "../components/ImageLightbox.jsx";
import { Arrow } from "../components/Icons.jsx";
import KartBench from "../bench/KartBench.jsx";
import { initial, linkState, updateCommand } from "./commands.js";
import { receiver, transmitter } from "./boards.js";
import FrameReader from "./FrameReader.jsx";
import BoardStory from "./BoardStory.jsx";
import Report from "./Report.jsx";
import "../components/project-page.css";
import "./kah.css";

const sections = [
  { id: "banc", title: "Pilotage" },
  { id: "preuve-traitement-embarque", title: "Trame NEC" },
  { id: "exploration", title: "Cartes 3D" },
  { id: "emetteur", title: "Émetteur" },
  { id: "recepteur", title: "Récepteur" },
  { id: "dossier", title: "Essais" },
  { id: "contribution", title: "Mon rôle" },
  { id: "documentation", title: "Documents" },
];

function Intro({ meta,onZoom }) {
  return (
    <header className="case-intro" aria-labelledby="project-title">
      <div className="site-wrap case-intro-inner">
        <a className="case-return" href="/#projets"><span aria-hidden="true">←</span> Tous les projets</a>
        <div className="case-intro-grid has-cover" id="preuve-analyse-du-besoin">
          <div className="case-intro-copy">
            <p className="kah-label">Projet 02 / Systèmes embarqués</p>
            <h1 id="project-title">Kart <br/>à Hélice<span>.</span></h1>
            <p className="case-intro-description">Une main sur le volant, l’autre sur la glissière. Entre le pilote et le kart, une carte envoie les ordres par infrarouge et l’autre les traduit en mouvement. À six, nous les avons conçues, fabriquées et mises à l’épreuve.</p>
            <div className="case-intro-actions">
              <a className="case-action" href="#banc">Piloter le kart <Arrow direction="down" size={17}/></a>
              <a className="case-action case-action-secondary" href="#exploration">Les cartes en 3D <Arrow direction="diagonal" size={16}/></a>
            </div>
          </div>
          <figure className="case-media case-media-photo">
            <button type="button" onClick={onZoom} aria-haspopup="dialog" aria-label="Agrandir la photo du kart et de la télécommande">
              <img src={meta.image} alt={meta.imageAlt} width="1200" height="1600" fetchPriority="high"/>
              <span className="case-media-icon" aria-hidden="true">+</span>
            </button>
            <figcaption><span>Fig. 01 / Les Héliboss</span><span>EQ21</span></figcaption>
          </figure>
        </div>
      </div>
    </header>
  );
}

function Prototypes({ onZoom }) {
  return (
    <section className="kah-prototypes" id="preuve-conception-de-la-solution" aria-labelledby="prototypes-title">
      <div className="site-wrap kah-block">
        <p className="kah-label">Atelier / Les deux prototypes</p>
        <div className="kah-split">
          <h2 id="prototypes-title">Deux cartes,<br/>un seul kart<span>.</span></h2>
          <p className="kah-lead">Pour ce kart d’intérieur, la commande doit rester précise et la propulsion doit s’arrêter si le signal se perd. Nous avons séparé la lecture des gestes, côté pilote, de la commande des actionneurs, côté kart.</p>
        </div>
        <div className="kah-photos">
          {[transmitter,receiver].map(board=><figure key={board.id}>
            <button type="button" onClick={onZoom(board.id)} aria-haspopup="dialog" aria-label={"Agrandir · "+board.name}>
              <img loading="lazy" src={"/kah/essais/"+board.id+".jpg"} alt={board.photo} width="1200" height="900"/>
              <span className="case-media-icon" aria-hidden="true">+</span>
            </button>
            <figcaption>
              <span>Fig. {board.number} / {board.name}</span>
              <a href={"#"+board.id}>Explorer en 3D ↓</a>
            </figcaption>
          </figure>)}
        </div>
      </div>
    </section>
  );
}

export default function KartPage({ project }) {
  const meta=projectMeta[project.title];
  const [state,change]=useReducer(updateCommand,initial);
  const link=linkState(state);
  const [active,setActive]=useState(null);
  const trigger=useRef(null);
  const tx=useRef(null), rx=useRef(null);
  const images={
    kart:{src:meta.image,alt:meta.imageAlt,caption:meta.imageCaption},
    emetteur:{src:"/kah/essais/emetteur.jpg",alt:transmitter.photo,caption:"Émetteur · DDV p. 120"},
    recepteur:{src:"/kah/essais/recepteur.jpg",alt:receiver.photo,caption:"Récepteur dans le châssis · DDV p. 118"},
    adresse:{src:"/kah/essais/adresse.png",alt:"Décodage sur l’oscilloscope de l’adresse et de son complément",caption:"Adresse 0x21 · DDV p. 51"},
    periode:{src:"/kah/essais/periode.png",alt:"Intervalle de 110 ms entre deux nouvelles trames à l’oscilloscope",caption:"Répétitivité · DDV p. 69"},
    klaxon:{src:"/kah/essais/klaxon.jpg",alt:"Signal carré du buzzer avec ses curseurs de mesure",caption:"Klaxon · DDV p. 144"},
  };
  const plans = ["emetteur","recepteur"].flatMap(id=>
    [["architecture-electronique-1.png","Architecture"],["schema-detaille-1.jpg","Schéma électrique"],
     ["plan-1.png","Plan de conception"],["implantation","Implantation du DDF"],
     ["algorigramme-1."+(id==="emetteur"?"jpg":"png"),"Algorigramme"]]
      .map(([file,label])=>{
        const caption=(id==="emetteur"?"Émetteur":"Récepteur")+" · "+label;
        const src=file==="implantation"
          ? "/kah/cartes/implantation-"+id+(id==="emetteur"?".jpg":".png")
          : "/kah/kah-"+id+"-"+file;
        return {src,alt:caption,caption,label,board:id};
      }));
  function zoom(key) {
    return event => {
      trigger.current=event.currentTarget;
      setActive(typeof key==="string"?images[key]:key);
    };
  }
  return (
    <article className="project-page kah" data-project={meta.slug} style={{"--cover-transition":"photo-"+meta.slug}}>
      <Intro meta={meta} onZoom={zoom("kart")}/>
      <ProjectContents sections={sections} />
      <div className="ink-sheet bench-sheet">
        <KartBench image={meta.image} document={project.detail.documents.find(doc=>doc.type==="DDC")} link={link} change={change}/>
      </div>
      <FrameReader link={link} change={change} onZoom={zoom("adresse")}/>
      <Prototypes onZoom={zoom}/>
      <div id="exploration">
        <div id="carte">
          <BoardStory ref={tx} other={rx} board={transmitter} link={link} change={change} onZoom={zoom("emetteur")}/>
          <BoardStory ref={rx} other={tx} board={receiver} link={link} change={change} onZoom={zoom("recepteur")}/>
        </div>
      </div>
      <Report detail={project.detail} plans={plans} zoom={zoom}/>
      <div className="site-wrap case-end">
        <a className="case-return" href="/#projets"><span aria-hidden="true">←</span> Tous les projets</a>
      </div>
      {active && <ImageLightbox images={[...Object.values(images),...plans]} image={active} onClose={()=>{
        setActive(null);
        trigger.current?.focus({preventScroll:true});
      }}/>}
    </article>
  );
}
