import { competencyUrl } from "../data/competencyRoutes.js";
import { Footage } from "./Film.jsx";

const documents = [
  ["DDC · Révision 3", "Dossier de conception", "Équipe 32 · 41 pages", "RMS_DDC_EQ32.pdf"],
  ["CDC · Version 4.1", "Cahier des charges", "IUT de Bordeaux · 12 pages", "RMS_CDC_v4.1.pdf"],
  ["KiCad · V2.2", "Schéma électrique", "Export vectoriel · 1 page", "schema-v22.pdf"],
];

function Contrast() {
  return (
    <figure className="rms-contrast">
      <figcaption>CNY70 / Conversion sur 10 bits</figcaption>
      <div className="rms-spectrum" role="img" aria-label="Plages mesurées de 460 à 600 sur blanc et 986 à 1 023 sur noir. Le seuil de 800 les sépare.">
        <span className="rms-white">Blanc<br/>460 – 600</span>
        <span className="rms-black">Noir<br/>986 – 1 023</span>
        <span className="rms-threshold">Seuil 800</span>
      </div>
      <p>Codes du convertisseur analogique-numérique · DDC p. 18</p>
    </figure>
  );
}

export default function Dossier({ meta }) {
  return (
    <>
      <section id="dossier" className="rms-tests" aria-labelledby="tests-title" tabIndex={-1}>
        <div className="site-wrap rms-block">
          <div className="rms-pair rms-prototype">
            <div>
              <p className="rms-label">04 / Essais sur maquette</p>
              <h2 id="tests-title">L’épreuve du banc<span>.</span></h2>
              <p className="rms-copy">Avant d’intégrer l’électronique au châssis, nous avons testé les fonctions du robot séparément. Dans cet extrait du CyberCV, on voit les câbles qui relient le robot à la carte d’essai, posée à côté.</p>
              <a className="case-return" href="/#cybercv">Voir le CyberCV complet ↗</a>
            </div>
            <Footage title="Sur le banc" poster={meta.image} src={meta.previewVideo}/>
          </div>
          <div className="rms-pair" id="contraste" tabIndex={-1}>
            <div>
              <h3>Où commence le blanc ?</h3>
              <p className="rms-copy">Entre 2 et 4 mm du sol, l’équipe a relevé 460 à 600 codes sur le blanc et 986 à 1 023 sur le noir. Le seuil de 800 du programme sépare les deux plages observées.</p>
              <p className="rms-copy">Le contraste a été conservé sous la lampe d’un smartphone. Ce test ne permet pas de conclure pour les trois voies sous les flashes du tournoi.</p>
            </div>
            <Contrast/>
          </div>
          <div className="rms-test-list">
            <section><p className="rms-label">SIM01 / Alimentation</p>
              <h3>2,42 V relevés</h3>
              <p>La référence du comparateur est inférieure de 80 mV aux 2,50 V calculés. L’arrêt moteur a été observé sur maquette. Cet essai ne confirme pas la coupure électrique sous 6,70 V sur le robot assemblé.</p>
            </section>
            <section><p className="rms-label">SIM02 / Détection</p>
              <h3>Cible à 40 cm</h3>
              <p>Le relevé confirme la détection sur la maquette et le départ sur télécommande. Le réglage de l’essai diffère du code présenté. Le résultat concerne cette configuration de la maquette.</p>
            </section>
            <section><p className="rms-label">SIM03 / Autonomie</p>
              <h3>65 min visées</h3>
              <p>Le cahier des charges assimile 15 min de combat à 65 min de déplacement sans obstacle. Le besoin estimé est de 477 mAh. Le dossier présenté ne donne pas les mesures finales d’autonomie, de masse et de gabarit.</p>
            </section>
            <section id="sim04"><p className="rms-label">SIM04 / Logiciel</p>
              <h3>6 scénarios validés</h3>
              <p>Les inversions brusques faisaient redémarrer l’UNO. L’ajout de pauses et le recul asymétrique ont résolu ce défaut sur la maquette. Écarter la première conversion a aidé à corriger le retard de la voie arrière.</p>
            </section>
          </div>
          <details className="rms-details">
            <summary>Pourquoi les chronos des essais diffèrent-ils de la simulation ?</summary>
            <p>Le tableau 4.5 compare les essais au fichier « Code » du DDC du 6 décembre 2026. La version utilisée pendant SIM02 et SIM04 reste incertaine. Sur le dohyo, la démonstration reprend la ronde des essais et accélère la lecture.</p>
            <table><thead><tr><th>Réglage</th><th>Essais maquette</th><th>Programme Arduino</th></tr></thead>
              <tbody>{[
                ["Filtre batterie", "450 ms", "800 ms"],
                ["Inversion", "120 ms", "100 ms puis 50 ms à demi-consigne"],
                ["Avance après bord arrière", "800 ms", "700 ms maximum"],
                ["Attaque G / D", "+90 / +90 %", "+100 / +100 %"],
                ["Patrouille G / D", "+65 / −55 %", "+85 / +60 %"],
                ["Seuil frontal", "45 cm pour l’essai à 40 cm", "40 cm à l’entrée, 45 cm à la sortie"],
              ].map(([label, a, b]) => <tr key={label}><th scope="row">{label}</th><td>{a}</td><td>{b}</td></tr>)}</tbody>
            </table>
          </details>
        </div>
      </section>
      <section className="site-wrap rms-block rms-credit" id="contribution" tabIndex={-1} aria-labelledby="credit-title">
        <div>
          <p className="rms-label">05 / Loann Gerbore · EQ32</p>
          <h2 id="credit-title">Ma contribution<span>.</span></h2>
        </div>
        <div>
          <p className="rms-lead">Au sein de notre équipe de cinq, j’ai conçu avec Darren la carte électronique du robot sous KiCad.</p>
          <p className="rms-copy">Nous avons dessiné le schéma électrique, placé les composants sur la carte, puis routé les pistes. J’ai également participé au dimensionnement de certains composants.</p>
          <p className="rms-copy">Pour comparer les capteurs Sharp, j’ai regardé à la fois leur portée et leurs limites à courte distance. Le robot devait repérer son adversaire à 40 cm, puis le suivre pendant l’approche.</p>
          <div className="rms-skills">
            <a href={competencyUrl("C.3")}>Concevoir <span>Concevoir et router la carte sous KiCad</span> ↗</a>
            <a href={competencyUrl("V.3")}>Vérifier <span>Confronter des mesures à un seuil de détection</span> ↗</a>
          </div>
        </div>
      </section>
      <section className="site-wrap rms-docs" id="documentation" tabIndex={-1} aria-labelledby="docs-title">
        <h3 id="docs-title">Documents du projet</h3>
        <ul className="case-links">
          {documents.map(([code, title, caption, file]) => (
            <li key={file}><a href={"/rms/" + file} target="_blank" rel="noreferrer">
              <span className="case-eyebrow">{code}</span>
              <strong>{title}</strong><span>PDF · {caption}</span>
              <span className="case-link-icon" aria-hidden="true">↗</span>
            </a></li>
          ))}
        </ul>
        <p>Les essais présentés portent sur la maquette. Les vidéos du tournoi montrent la version finale du robot.</p>
      </section>
    </>
  );
}
