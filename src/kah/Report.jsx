import { useState } from "react";
import { competencyUrl } from "../data/competencyRoutes.js";

const results = [
  ["Période","110 ms","Entre deux nouvelles consignes","La cible est de 108 ms, avec une tolérance de 10 %. Les curseurs de l’oscilloscope encadrent le début de deux trames successives.","69–70","periode"],
  ["Propulsion","1,990 ms","Pleine puissance","Au minimum, l’impulsion mesurée à l’entrée du contrôleur dure 0,990 ms. Au niveau intermédiaire testé, elle atteint 1,550 ms.","121"],
  ["Direction","1,49 ms","Roues au centre","Les butées donnent 0,99 ms à gauche et 1,95 ms à droite. Les trois mesures sont dans les tolérances. L’équipe a relié l’asymétrie à la conversion de la consigne dans le récepteur.","130"],
  ["Klaxon","4 kHz","Fréquence du buzzer","Sur une période de 250 µs, le signal reste haut 124 µs. Le rapport cyclique de 49,6 % est proche des 50 % demandés.","144–146","klaxon"],
];

function Measurements({zoom}) {
  const [index,select]=useState(0);
  const [,value,title,description,pages,image]=results[index];
  return <section className="kah-results" id="dossier" aria-labelledby="results-title">
    <div className="site-wrap kah-block" id="preuve-verification-et-conformite">
      <p className="kah-label">04 / Mesures sur prototype</p>
      <h2 id="results-title">L’épreuve du banc<span>.</span></h2>
      <div className="kah-split kah-measures">
        <div>
          <div className="kah-tabs" role="group" aria-label="Choisir une mesure">
            {results.map(([label],i)=><button type="button" key={label} aria-pressed={i===index} onClick={()=>select(i)}>{label}</button>)}
          </div>
          <div className="kah-value" aria-live="polite">
            <strong>{value}</strong>
            <h3>{title}</h3>
            <p className="kah-copy">{description}</p>
            <p className="kah-caption">DDV · p. {pages}</p>
            {image && <button className="kah-text" type="button" onClick={zoom(image)} aria-haspopup="dialog">Relevé de l’oscilloscope ＋</button>}
          </div>
        </div>
        <div>
          <h3>Deux écarts à expliquer</h3>
          <p className="kah-copy">La matrice finale classe 22 exigences sur 24 comme conformes. Les deux écarts n’ont pas les mêmes conséquences pour le prototype.</p>
          <details open>
            <summary>Voyant de la télécommande</summary>
            <p>Le voyant atteint 96,44 mcd pour une cible de 50 mcd à ±20 %. L’équipe a identifié la résistance de limitation comme cause de l’écart. Sa modification reste à valider.</p>
          </details>
          <details>
            <summary>Fixation du récepteur</summary>
            <p>Le centre du perçage inférieur gauche se situe à 4,94 mm du bord. Il est trop proche de la découpe. La carte se monte tout de même sur le châssis, ce qui a permis de poursuivre les essais.</p>
          </details>
          <details>
            <summary>Que se passe-t-il sans signal ?</summary>
            <p>Une adresse étrangère (0x32) ou une coupure infrarouge ramène la commande moteur à 1 ms. Le servo conserve son angle et le klaxon son état. C’est le cas reproduit par le bouton « Couper la liaison ».</p>
          </details>
          <p className="kah-caption">DDV · p. 87, 109–110 et 148–150</p>
        </div>
      </div>
    </div>
  </section>;
}

export default function Report({ detail,plans,zoom }) {
  const files=[
    ...detail.documents.map(({type,title,href})=>[type,title,href,type==="CDC"?"16 pages":"143 pages"]),
    ["DDF","Fabrication de l’émetteur","/kah/docs/kah-emetteur.pdf","11 pages"],
    ["DDF","Fabrication du récepteur","/kah/docs/kah-recepteur.pdf","12 pages"],
    ["DDV","Vérification et conformité","/kah/docs/kah-essais.pdf","Extraits · 21 pages"],
  ];
  return <>
    <section className="site-wrap kah-plans" id="visuels" aria-label="Plans et schémas">
      {["Émetteur","Récepteur"].map((name,i)=><div key={name}>
        <h3>{name}</h3>
        {plans.filter(item=>item.board===(i?"recepteur":"emetteur")).map(image=>
          <button type="button" key={image.src} onClick={zoom(image)} aria-haspopup="dialog" aria-label={image.caption}>
            {image.label} <span>＋</span>
          </button>)}
      </div>)}
      <details className="kah-notes">
        <summary>Du dossier au prototype, quels repères retenir ?</summary>
        <p>Les premières implantations ont évolué. Les vues 3D suivent les typons et les plans des deux dossiers de fabrication. Sur l’émetteur, le schéma relie le bouton K1 à PB1 alors que le programme V2 déclare l’entrée 4. La vue des pistes suit le schéma. La broche utilisée lors des essais reste à confirmer.</p>
        <p>Pour l’adresse, le dossier de conception indique 21 en décimal à la page 116. Le programme V2 et les captures d’oscilloscope des pages 51 et 52 du dossier de vérification donnent 0x21, puis 0xA1 avec le klaxon. Le simulateur reprend ces deux valeurs.</p>
      </details>
    </section>
    <Measurements zoom={zoom}/>
    <section className="site-wrap kah-block kah-split" id="contribution" aria-labelledby="credit-title">
      <div id="preuve-apports-du-projet">
        <p className="kah-label">05 / Loann Gerbore · EQ21</p>
        <h2 id="credit-title">Ma contribution<span>.</span></h2>
        <p className="kah-copy">Nous étions six dans l’équipe des Héliboss. Nous avons réparti le travail entre deux groupes, chacun chargé de l’électronique d’une carte et du logiciel de l’autre.</p>
      </div>
      <div>
        <p className="kah-lead">Avec Adam Ibrhountane, j’ai conçu l’électronique du récepteur embarqué sur le kart et programmé l’émetteur de la télécommande.</p>
        <p className="kah-copy">Côté récepteur, nous avons travaillé sur l’alimentation, le traitement du signal et la mise en sécurité du kart. Avec Matteo Avigni, nous avons aussi préparé le dossier de fabrication de la carte. Côté émetteur, Adam et moi avons codé les commandes et rédigé les essais de répétitivité des trames infrarouges.</p>
        <p className="kah-copy">Deux contraintes ont guidé nos choix. Le chiffrage de conception s’élève à 95,58 € TTC pour une limite de 160 €. Le dossier de vérification indique 58 heures de réalisation, dans le délai prévu.</p>
        <p className="kah-caption">DDC · p. 83–113, 121–123, 137 · DDF récepteur · DDV p. 39, 61 et 147</p>
        <details>
          <summary>Savoir-faire mobilisés · Repères du portfolio</summary>
          <ul className="kah-skills">{detail.competencies.map(({code,label})=><li key={code}>
            <a href={competencyUrl(code)}><span className="case-code">{code}</span>{label} ↗</a>
          </li>)}</ul>
        </details>
      </div>
    </section>
    <section className="site-wrap kah-docs" id="documentation" aria-labelledby="docs-title">
      <h3 id="docs-title">Documents du projet</h3>
      <ul className="case-links">
        {files.map(([type,title,href,info])=><li key={href}>
          <a href={href} target="_blank" rel="noreferrer">
            <span className="case-eyebrow">{type} · PDF</span><strong>{title}</strong>
            <span>{info}</span><span className="case-link-icon" aria-hidden="true">↗</span>
          </a>
        </li>)}
      </ul>
    </section>
  </>;
}
