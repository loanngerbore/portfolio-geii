import { useRef, useState } from "react";
import ProjectScene from "../components/ProjectScene.jsx";

const circuits = [
  {
    key: "sharp", label: "Adversaire", pos: [162.65, 59], pins: "J-C4 / J-C5 / J-C6 → A5 / A4 / A3",
    title: "Situer la cible",
    text: "Deux Sharp GP2Y0A21YK0F regardent devant, le troisième à gauche sur le shield. Leur plage de 10 à 80 cm sur cible blanche couvre la distance de 40 cm imposée.",
    detail: "Chaque module dispose de 22 µF au schéma. Avec la tension de service et la tolérance retenues, il reste environ 12 µF au calcul pour un minimum recommandé de 10 µF.",
  },
  {
    key: "cny", label: "Bordure", pos: [160.63, 84.6], pins: "J-C1 / J-C2 → A0 / A1 / A2",
    title: "Lire le sol",
    text: "À l’avant, les deux CNY70 sous la rampe indiquent de quel côté apparaît le blanc. À l’arrière, le troisième indique quand repartir vers le centre.",
    detail: "Le blanc réfléchit davantage l’infrarouge. Le phototransistor conduit plus et la tension lue diminue. Le programme ignore une première conversion puis retient la médiane de cinq lectures.",
  },
  {
    key: "motors", label: "Moteurs", pos: [122, 65], pins: "D8 / D9 · D7 / D10 → U1 → J5",
    title: "Braquer sans volant",
    text: "Le double pont en H DRV8835 commande les deux motoréducteurs GM3. Deux vitesses différentes dessinent une courbe. Des sens opposés produisent un pivot.",
    detail: "En mode PHASE/ENABLE, D8 et D7 fixent les sens gauche et droit. D9 et D10 portent les commandes PWM. Une commande nulle freine les roues sans déconnecter l’alimentation.",
  },
  {
    key: "battery", label: "Batterie", pos: [145.5, 81], pins: "R1–R4 → U2 → D12",
    title: "Surveiller la LiPo",
    text: "Deux ponts diviseurs fournissent une référence et une image de la tension batterie. Le MCP6002 compare les deux et prévient l’UNO par un niveau bas.",
    detail: "La LiPo 2S prévue fournit 7,4 V nominaux pour 800 mAh. La régulation 5 V repose sur l’UNO. Le contrôle de continuité entre J7.1 et +BATT reste à réaliser sur le montage.",
  },
  {
    key: "ir", label: "Départ IR", pos: [103.6, 74.86], pins: "J-C3 → D13",
    title: "Attendre l’arbitre",
    text: "Le récepteur infrarouge ST027 transmet le signal de départ à l’UNO. L’ordre de la télécommande IRC01 a bien provoqué le départ sur maquette.",
    detail: "Le programme étudié accepte toute trame décodée. Il reste à vérifier le rejet des trames étrangères avec le récepteur câblé sur D13.",
  },
];

export default function Shield({ project, onZoom }) {
  const [selected, select] = useState(0);
  const [back, reverse] = useState(false);
  const [plan, flatten] = useState(false);
  const [visible, show] = useState(true);
  const [technical, explain] = useState(false);
  const pins = useRef(null);
  const goToCircuit = useRef(null);
  const circuit = circuits[selected];

  function pick(index) {
    show(true);
    select(index);
    goToCircuit.current?.(index);
  }

  const inspector = {
    back, plan, track: visible ? circuit.key : null, pins, select, goToCircuit, count: circuits.length,
    header: (
      <div className="rms-copper-header">
        <p className="project-scene__source"><span aria-hidden="true"/>03 / Électronique · KiCad V2.2</p>
        <h2>Sous le cuivre<span>.</span></h2>
        <div className="rms-circuit-tabs" role="group" aria-label="Fonction électronique">
          {circuits.map(({label, key}, i) =>
            <button type="button" key={key} aria-pressed={selected === i} onClick={() => pick(i)}>
              <span>0{i+1}</span> {label}
            </button>)}
        </div>
      </div>
    ),
    description: (
      <div className="rms-circuit-copy">
        <div aria-live="polite" aria-atomic="true" key={circuit.key} className="rms-circuit-data">
          <p className="rms-pins">{circuit.pins}</p>
          <h3>{circuit.title}</h3>
          <p>{technical ? circuit.detail : circuit.text}</p>
        </div>
        <button type="button" className="rms-more" aria-pressed={technical} onClick={() => explain(!technical)}>
          {technical ? "← Fonction" : "Détail technique ＋"}
        </button>
      </div>
    ),
    overlay: (
      <>
        <div className="rms-board-tools">
          <div className="rms-choices" role="group" aria-label="Face de la carte">
            <button aria-pressed={!back} onClick={() => reverse(false)}>Dessus</button>
            <button aria-pressed={back} onClick={() => reverse(true)}>Dessous</button>
            <button aria-pressed={plan} onClick={() => flatten(!plan)} title="Vue en plan">Plan</button>
          </div>
          <button aria-pressed={visible} className="rms-toggle" onClick={() => show(!visible)}>Pistes</button>
        </div>
        <div className="rms-pin-layer" ref={pins} hidden={!visible}>
          {circuits.map(({ label, key, pos: [x,y] }, i) => (
            <button key={key} data-x={x} data-y={y} aria-label={"Isoler les pistes · " + label}
              title={label} aria-pressed={selected === i} onClick={() => pick(i)}>{i+1}</button>
          ))}
        </div>
        <p className="rms-legend" hidden={!visible}><span>Face visible</span><span>Face opposée</span><span>Via</span></p>
      </>
    ),
  };
  return (
    <>
      <ProjectScene project={project} inspector={inspector}/>
      <section className="site-wrap rms-pcb-notes" aria-label="Données du shield V2.2">
        <div className="rms-board-info">
          <p>FR4 double face · 1,6 mm<br/>68,58 × 53,34 mm</p>
          <p>Le shield V2.2 s’enfiche sur l’Arduino UNO. Les volumes, la sérigraphie et les pistes proviennent du projet KiCad. Les empreintes sans modèle 3D restent nues.</p>
          <button className="case-action case-action-secondary" onClick={onZoom} aria-haspopup="dialog">Agrandir le schéma électrique <span aria-hidden="true">＋</span></button>
        </div>
        <details className="rms-details">
          <summary>De la maquette au PCB, quelles broches changent ?</summary>
          <p>Le capteur latéral change de côté. Il faut donc revoir le sens du pivot et le câblage logiciel. Les voyants de diagnostic de la maquette occupent aussi deux entrées nécessaires au shield.</p>
          <table>
            <thead><tr><th>Signal</th><th>Programme maquette</th><th>Shield V2.2</th></tr></thead>
            <tbody>{[
              ["CNY gauche, droit, arrière", "A0, A1, A2", "A0, A1, A2"],
              ["Sharp avant gauche / droit", "A3 / A4", "A5 / A4"],
              ["Sharp latéral", "A5 à droite", "A3 à gauche"],
              ["Alerte / départ IR", "D2 / D11", "D12 / D13"],
              ["Sens gauche / droit", "D7 / D8", "D8 / D7"],
              ["PWM gauche / droit", "D9 / D10", "D9 / D10"],
            ].map(([label, a, b]) => <tr key={label}><th scope="row">{label}</th><td>{a}</td><td>{b}</td></tr>)}</tbody>
          </table>
        </details>
      </section>
    </>
  );
}
