import ProjectContents from "../components/ProjectContents.jsx";
import { useEffect, useRef, useState } from "react";
import { projectMeta } from "../data/projectRoutes.js";
import { Arrow } from "../components/Icons.jsx";
import ImageLightbox from "../components/ImageLightbox.jsx";
import ThermometerBench from "../bench/ThermometerBench.jsx";
import BoardStory from "./BoardStory.jsx";
import Report from "./Report.jsx";
import "../components/project-page.css";
import "./tdb.css";

const sections = [
  { id: "banc", title: "Simulation" },
  { id: "preuve-dimensionnement", title: "Seuils" },
  { id: "exploration", title: "Carte 3D" },
  { id: "visuels", title: "Fabrication" },
  { id: "dossier", title: "Essais" },
  { id: "contribution", title: "Mon rôle" },
  { id: "documentation", title: "Documents" },
];
const photos = {
  prototype: ["/tdb/eq21/eq21.png","Carte EQ21 assemblée, sonde à gauche et rangée de trois LED à droite","Prototype · DDV p. 6"],
  pont: ["/tdb/tdb-seuils-isis.png","Simulation du pont de résistances sous ISIS","Les deux tensions de référence · DDC p. 22"],
  schema: ["/tdb/tdb-schema-final.png","Schéma électrique complet du thermomètre de bain","Schéma final"],
  architecture: ["/tdb/tdb-architecture.png","Architecture de la chaîne de mesure","Architecture fonctionnelle"],
  logique: ["/tdb/tdb-simulation-tiede.png","Simulation de la sortie tiède sous ISIS","Vérification de la logique"],
  routage: ["/tdb/tdb-routage.png","Pistes des deux couches du circuit imprimé EQ21","Routage sous ARES"],
  percage: ["/tdb/eq21/percage.png","Perçage du circuit imprimé","Perçage · DDF p. 8"],
  implantation: ["/tdb/eq21/implantation.png","Implantation des composants traversants","Implantation · DDF p. 9"],
  nomenclature: ["/tdb/tdb-nomenclature.png","Tableau des composants et de leur coût","Nomenclature"],
  banc: ["/v2/tdb/thermometre.jpg","Carte et afficheur de l’étuve thermique","Montage d’essai"],
};
const images = Object.fromEntries(Object.entries(photos).map(([key,[src,alt,caption]])=>[key,{src,alt,caption}]));

function Intro({zoom}) {
  return (
    <header className="case-intro" aria-labelledby="project-title">
      <div className="site-wrap case-intro-inner">
        <a className="case-return" href="/#projets"><span aria-hidden="true">←</span> Tous les projets</a>
        <div className="case-intro-grid has-cover" id="preuve-analyse-du-besoin">
          <div className="case-intro-copy">
            <p className="tdb-label">Projet 04 / Électronique analogique</p>
            <h1 id="project-title">Thermomètre<br/> de bain<span>.</span></h1>
            <p className="case-intro-description">Comment indiquer la température d’un bain de bébé avec trois voyants ? À quatre, nous avons conçu, fabriqué et testé une carte qui traduit la tension d’une sonde en une couleur.</p>
            <div className="case-intro-actions">
              <a className="case-action" href="#banc">Tester le circuit <Arrow direction="down" size={17}/></a>
              <a className="case-action case-action-secondary" href="#exploration">La carte en 3D <Arrow direction="diagonal" size={16}/></a>
            </div>
          </div>
          <figure className="case-media case-media-photo">
            <button type="button" onClick={zoom("prototype")} aria-haspopup="dialog" aria-label="Agrandir la photo de la carte EQ21">
              <img src={images.prototype.src} alt={images.prototype.alt} width="1748" height="1154" fetchPriority="high"/>
              <span className="case-media-icon" aria-hidden="true">+</span>
            </button>
            <figcaption><span>Fig. 01 / Carte assemblée</span><span>EQ21</span></figcaption>
          </figure>
        </div>
      </div>
    </header>
  );
}

function Divider({ voltage, setVoltage, zoom, diagnose }) {
  const correction=useRef(null);
  useEffect(()=>{
    function reveal() {
      if(window.location.hash==="#preuve-verification-et-corrections") correction.current.open=true;
    }
    reveal();
    window.addEventListener("hashchange",reveal);
    return ()=>window.removeEventListener("hashchange",reveal);
  },[]);
  return (
    <section className="site-wrap tdb-section tdb-split" aria-labelledby="divider-title" id="preuve-dimensionnement">
      <div>
        <p className="tdb-label">02 / Dimensionnement</p>
        <h2 id="divider-title">30 mV d’écart<span>.</span></h2>
        <p className="tdb-lead">La sonde LM35DZ délivre 10 mV par degré. Entre 36 et 39 °C, sa tension passe de 360 à 390 mV.</p>
        <p className="tdb-copy">Pour créer les deux références, nous avons divisé les 5 V de l’alimentation avec un pont de résistances. Chaque comparateur reçoit la mesure de la sonde et l’une de ces références.</p>
        <button className="tdb-text" onClick={zoom("pont")} aria-haspopup="dialog">Voir le pont simulé sous ISIS ＋</button>
      </div>
      <div>
        <div className="tdb-scale">
          <label htmlFor="tdb-millivolts">Tension de la sonde <b>{(voltage/10).toLocaleString("fr-FR")} °C</b></label>
          <div style={{"--reading":(voltage-320)/1.1+"%"}}>
            <span>{voltage} mV</span>
            <input id="tdb-millivolts" type="range" min={320} max={430} value={voltage}
              aria-valuetext={voltage+" millivolts, soit "+(voltage/10).toLocaleString("fr-FR")+" degrés Celsius"}
              onChange={event=>setVoltage(event.target.valueAsNumber)}/>
            <i>360 mV</i><i>390 mV</i>
          </div>
        </div>
        <details className="tdb-detail">
          <summary>Comment obtenir les deux seuils ?</summary>
          <p>Avec 0,1 mA sous 5 V, il faut 50 kΩ au total. Depuis la masse, 3,6 kΩ donnent 360 mV. En ajoutant 300 Ω, on atteint 390 mV. Pour les 46,1 kΩ restants, nous avons associé trois résistances E24 en série, 43 kΩ, 3 kΩ et 100 Ω.</p>
        </details>
        <details className="tdb-detail" id="preuve-verification-et-corrections" ref={correction}>
          <summary>Pourquoi le rouge s’allumait-il à 37 °C ?</summary>
          <p>Les entrées du comparateur chaud étaient inversées. Après correction, nous avons remplacé la logique NAND par une porte NOR. À 370 mV, les deux comparateurs sont à zéro et la porte allume le vert.</p>
          <button type="button" className="tdb-text" onClick={diagnose}>Rejouer l’erreur à 37 °C ↑</button>
        </details>
      </div>
    </section>
  );
}

export default function ThermometerPage({project}) {
  const meta=projectMeta[project.title];
  const [voltage,setVoltage]=useState(370);
  const [reversed,setReversed]=useState(false);
  const [active,setActive]=useState(null);
  const trigger=useRef(null);
  const controls={voltage,setVoltage,reversed,setReversed};

  function zoom(key) {
    return event=>{
      trigger.current=event.currentTarget;
      setActive(images[key]);
    };
  }
  function diagnose() {
    setVoltage(370);
    setReversed(true);
    const target=document.getElementById("banc");
    target.focus({preventScroll:true});
    target.scrollIntoView();
  }
  return (
    <article className="project-page tdb" data-project={meta.slug} style={{"--cover-transition":"photo-"+meta.slug}}>
      <Intro zoom={zoom}/>
      <ProjectContents sections={sections} />
      <div className="bench-sheet ink-sheet">
        <ThermometerBench {...controls} document={project.detail.documents.find(doc=>doc.type==="DDC")}/>
      </div>
      <Divider voltage={voltage} setVoltage={setVoltage} zoom={zoom} diagnose={diagnose}/>
      <BoardStory {...controls} zoom={zoom}/>
      <Report detail={project.detail} zoom={zoom} images={images}/>
      <div className="site-wrap case-end">
        <a className="case-return" href="/#projets"><span aria-hidden="true">←</span> Tous les projets</a>
      </div>
      {active && <ImageLightbox images={Object.values(images)} image={active} onClose={()=>{
        setActive(null);
        trigger.current?.focus({preventScroll:true});
      }}/>}
    </article>
  );
}
