import { useState } from "react";
import { readThermometer } from "../bench/logic.js";
import { lamps } from "./board.js";
import { competencyUrl } from "../data/competencyRoutes.js";

const readings=[
  ["froid","cold",365,"À 36,5 °C, le modèle a déjà basculé au vert. Sur la photo, le voyant bleu est encore allumé."],
  ["tiede","warm",395,"À 39,5 °C, le voyant vert est encore allumé sur la maquette. Le modèle a déjà dépassé le seuil du rouge."],
  ["chaud","hot",406,"À 40,6 °C, on dépasse aussi le seuil haut relevé sur le prototype. Le modèle et la carte affichent tous les deux le rouge."],
];
const tests=[
  ["Seuils","36,5 et 39,5 °C","Pendant la chauffe, l’affichage variait trop vite pour lire le basculement des LED. Nous avons donc relevé les seuils après stabilisation et arrêt de l’étuve. L’écart de +0,5 °C reste dans la tolérance de ±5 %.",9],
  ["Autonomie","7,6 mA mesurés","Avec le voyant rouge allumé, les 350 mAh de la LiPo 2S donnent environ 46 h par calcul, ou 37 h avec 80 % de capacité utile. Ces deux estimations dépassent l’objectif de 24 h. La durée n’a pas été chronométrée.",13],
  ["Luminosité","45 à 55 mcd visées","À partir des courants des LED et des fiches techniques, nous avons estimé les intensités à 50,3 mcd pour le bleu, 48,8 pour le vert et 50,7 pour le rouge. Les trois valeurs se situent dans la plage demandée.",29],
  ["Mécanique","100,8 mm · Hors tolérance","La longueur dépasse de 0,3 mm la limite haute de 100,5 mm. Les trous de fixation mesurent de 2,73 à 3,20 mm pour 4 mm demandés. Le dossier signale ces écarts sans correction à ce stade.",38],
];
const pages={CDC:11,DDC:38,DDF:11,DDV:39};
const ddv="/tdb/eq21/tdb-ddv.pdf";
const documents=[
  {type:"DDF",title:"Dossier de fabrication",href:"/tdb/eq21/tdb-ddf.pdf"},
  {type:"DDV",title:"Dossier de vérification",href:ddv},
];

function Fabrication({ zoom, images }) {
  return (
    <section className="site-wrap tdb-section" id="visuels" aria-labelledby="fab-title">
      <p className="tdb-label">04 / Fabrication · Double face</p>
      <div className="tdb-split" id="preuve-conception-de-la-solution">
        <h2 id="fab-title">Du tracé à la plaque<span>.</span></h2>
        <div>
          <p className="tdb-lead">Une fois le schéma validé sous ISIS, nous avons routé les deux faces de la carte sous ARES.</p>
          <p className="tdb-copy">Après l’insolation et la gravure, nous avons percé et découpé la plaque, puis vérifié la continuité des pistes avant la soudure et la mise sous tension.</p>
          <p className="tdb-copy">Le modèle 3D reprend les typons et le plan d’implantation du dossier de fabrication, orientés d’après la photo du prototype. Les volumes, l’éclaté et les surbrillances sont schématiques.</p>
        </div>
      </div>
      <div className="tdb-plans">
        {["schema","routage","implantation"].map(key=>(
          <button type="button" key={key} onClick={zoom(key)} aria-haspopup="dialog">
            <img loading="lazy" src={images[key].src} alt={images[key].alt}/>
            <span>{images[key].caption} <b aria-hidden="true">＋</b></span>
          </button>
        ))}
      </div>
      <details className="tdb-detail">
        <summary>Autres plans et calculs</summary>
        <div className="tdb-extra">
          {["architecture","logique","percage","nomenclature"].map(key=>
            <button type="button" className="tdb-text" key={key} onClick={zoom(key)} aria-haspopup="dialog">{images[key].caption} ＋</button>)}
        </div>
        <p>En conception, le bilan de 7,382 mA donnait une capacité minimale d’environ 213 mAh avec marge. L’équipe a retenu une LiPo 2S de 350 mAh. Le coût estimé dans le dossier de conception atteint 6,31 € TTC.</p>
      </details>
    </section>
  );
}

function Trials({zoom}) {
  const [index,select]=useState(0);
  const [key,observed,tenths,explanation]=readings[index];
  const ideal=readThermometer(tenths,false);
  const model=lamps.find(led=>ideal[led.key]);
  const actual=lamps.find(led=>led.key===observed);
  const temp=(tenths/10).toLocaleString("fr-FR");
  return (
    <section className="tdb-trials" id="dossier" aria-labelledby="trial-title">
      <div className="site-wrap tdb-section">
        <div className="tdb-split">
          <div>
            <p className="tdb-label">05 / Essais · Photos du prototype</p>
            <h2 id="trial-title">Dans l’étuve<span>.</span></h2>
            <p className="tdb-copy">L’écran de l’étuve affiche la température de l’air. Sur la carte, observez la couleur du voyant.</p>
            <div className="tdb-tabs" role="group" aria-label="Photographies des essais en étuve">
              {readings.map(([id,,value],i)=>
                <button key={id} type="button" aria-pressed={i===index} onClick={()=>select(i)}>{(value/10).toLocaleString("fr-FR")} °C</button>)}
            </div>
            <div className="tdb-observation" aria-live="polite">
              <dl className="tdb-compare">
                {[[model,"Modèle idéal"],[actual,"Prototype"]].map(([led,title])=>(
                  <div key={title}>
                    <dt>{title}</dt>
                    <dd><i style={{background:led.color}}/>{led.name}</dd>
                  </div>
                ))}
              </dl>
              <p>{explanation}</p>
            </div>
            <button className="tdb-text" type="button" onClick={zoom("banc")} aria-haspopup="dialog">Vue d’ensemble du banc ＋</button>
          </div>
          <figure>
            <div className="tdb-oven">
              <img src={"/tdb/eq21/"+key+".jpg"} loading="lazy" width="1875" height="2500"
                alt={"Étuve à "+temp+" °C, voyant "+actual.name.toLowerCase()+" allumé sur la carte EQ21"}/>
            </div>
            <figcaption>Fig. 0{index+2} / DDV · Comparaison des trois états</figcaption>
          </figure>
        </div>
        <div className="tdb-results">
          {tests.map(([label,title,text,page])=>
            <section key={label}>
              <p className="tdb-label">{label}</p>
              <h3>{title}</h3>
              <p className="tdb-copy">{text}</p>
              <a className="tdb-text" href={ddv+"#page="+page} target="_blank" rel="noreferrer">DDV · p. {page} ↗</a>
            </section>)}
        </div>
      </div>
    </section>
  );
}

export default function Report({ detail,zoom,images }) {
  return <>
    <Fabrication zoom={zoom} images={images}/>
    <Trials zoom={zoom}/>
    <section className="site-wrap tdb-section tdb-split" id="contribution" aria-labelledby="role-title">
      <div>
        <p className="tdb-label">06 / Loann Gerbore · EQ21</p>
        <h2 id="role-title">Ma contribution<span>.</span></h2>
      </div>
      <div id="preuve-apports-du-projet">
        <p className="tdb-lead">Nous avons réalisé ce projet à quatre. Chacun a participé à toutes les étapes, de la conception du circuit aux essais du prototype.</p>
        <p className="tdb-copy">Entre 36 et 39 °C, la tension de la sonde ne varie que de 30 mV. Pour comprendre les écarts mesurés en étuve, nous avons comparé nos calculs aux simulations sous ISIS et aux mesures sur la carte.</p>
        <details className="tdb-detail">
          <summary>Savoir-faire mobilisés · Repères du portfolio</summary>
          {detail.competencies.map(({code,label})=>
            <a className="tdb-skill" href={competencyUrl(code)} key={code}><b>{code}</b> {label}<span aria-hidden="true">↗</span></a>)}
        </details>
      </div>
    </section>
    <section className="site-wrap tdb-docs" id="documentation" aria-labelledby="tdb-docs-title">
      <h3 id="tdb-docs-title">Documents du projet</h3>
      <ul className="case-links">
        {[...detail.documents,...documents].map(({type,title,href})=><li key={type}>
          <a href={href} target="_blank" rel="noreferrer">
            <span className="case-eyebrow">{type}</span>
            <strong>{title}</strong><span>PDF · {pages[type]} pages{type==="DDV"?" · 47 Mo":""}</span>
            <span className="case-link-icon" aria-hidden="true">↗</span>
          </a>
        </li>)}
      </ul>
    </section>
  </>;
}
