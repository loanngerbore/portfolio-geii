import { hex } from "../kah/commands.js";
import { Control, SourceNote } from "./Controls.jsx";
import KartModel from "./KartModel.jsx";
import "./bench.css";

function Byte({ label, value, split, high, low }) {
  const binary = value.toString(2).padStart(8, "0");
  return (
    <div className="kart-byte">
      <div>{label} <strong>{hex(value)}</strong></div>
      <div className="kart-bits" aria-label={binary.split("").join(" ")} role="img">
        {[...binary].map((bit, index) => (
          <span key={index} data-high={index < split || undefined} data-on={bit === "1" || undefined}>{bit}</span>
        ))}
      </div>
      <p><span>{high}</span> · {low}</p>
    </div>
  );
}

export default function KartBench({ document, image, link, change }) {
  const { power, steering, horn, hold: lost, frame, output } = link;
  return (
    <section id="banc" className="bench site-wrap" aria-labelledby="bench-title" tabIndex={-1}>
      <div className="bench-head">
        <p className="case-eyebrow">01 / Pilotage · EQ21</p>
        <h2 id="bench-title">Piloter le kart<span>.</span></h2>
        <p>Réglez la puissance et la direction, puis coupez la liaison infrarouge pour tester la réaction du kart.</p>
      </div>
      <div className="bench-controls">
        <Control label="Puissance" max={7} value={power} onChange={power => change({ power })} display={power + " / 7"} />
        <Control label="Direction" max={30} value={steering} onChange={steering => change({ steering })} display={steering + " / 30"} />
        <div className="bench-actions">
          <button type="button" aria-pressed={horn} onClick={() => change({ horn: !horn })}>
            <span className="bench-lamp" />Klaxon
          </button>
          <button type="button" className="bench-toggle" onClick={() => change("toggle")}>
            {lost ? "Rétablir la liaison" : "Couper la liaison"}
          </button>
        </div>
        <p className="bench-response" role="status">
          {lost ? "Réception interrompue. Le moteur passe à zéro et les roues gardent leur dernière orientation."
            : horn ? "Le klaxon est demandé. Le bit de poids fort de l’adresse passe à 1, les sept autres identifient l’équipe."
            : "Les trois bits de gauche codent la puissance. Les cinq autres règlent la direction."}
        </p>
      </div>
      <div className="bench-visual">
        <div className="bench-screen kart-view" data-orbit-frame="">
          <KartModel image={image} output={output} />
          <div className="bench-state" data-off={!!lost}>
            <span className="bench-lamp" />{lost ? "Signal perdu · moteur à 0" : "Réception IR · EQ21"}
          </div>
        </div>
      </div>
      <div className="bench-readings kart-frame" role="group" aria-label="Octets utiles émis en infrarouge, protocole NEC">
        <Byte label="Adresse NEC" value={frame.address} split={1} high="Klaxon" low="Équipe" />
        <Byte label="Donnée NEC" value={frame.data} split={3} high="Puissance" low="Direction" />
      </div>
      <SourceNote document={document} page={123}>
        Simulation du programme V2. Les mouvements sont illustratifs et le klaxon reste silencieux. Les deux cartes 3D reprennent vos réglages.
      </SourceNote>
    </section>
  );
}
