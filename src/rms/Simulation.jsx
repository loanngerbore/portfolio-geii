import { useEffect, useRef, useState } from "react";
import Dohyo from "./Dohyo.jsx";
import { MAX_PWM, STEP, THRESHOLD, pwm } from "./controller.js";
import { beams, finished, missedOrbit, place, scene } from "./arena.js";
import { recording } from "./recording.js";

const PLAYBACK_RATE = 2;
const situations = { duel: "Face à face", side: "À droite", search: "Recherche", edge: "Bordure" };
const decisions = {
  ready: ["Départ reçu", "L’Arduino entre dans la boucle de décision."],
  search: ["Patrouille", "Les roues tournent en sens opposés. Le robot pivote sur place à la recherche de la cible."],
  pivot: ["Pivot à droite", "Le capteur droit repère Orange. Notre robot se tourne pour lui faire face."],
  attack: ["Attaque frontale", "Notre robot ajuste son cap, puis fonce quand ses deux capteurs avant repèrent Orange."],
  left: ["Bord gauche", "Le capteur gauche a vu le blanc. Le robot recule en courbe jusqu’au blanc à l’arrière ou à la détection de la cible."],
  right: ["Bord droit", "Le capteur droit a vu le blanc. Le robot recule en courbe jusqu’au blanc à l’arrière ou à la détection de la cible."],
  back: ["Double détection", "Les deux capteurs avant voient le blanc. Recul de 250 ms maximum, sous surveillance du capteur arrière."],
  turn: ["Dégagement", "Le recul est terminé. Le robot pivote à droite pendant 350 ms, puis reprend sa recherche."],
  boost: ["Retour en avant", "Le capteur arrière a vu le blanc. Le robot avance pendant 700 ms maximum et surveille l’avant dès 200 ms."],
  stop: ["Arrêt batterie", "Après 800 ms d’alerte, les moteurs s’arrêtent. Rétablissez la batterie dans les commandes ci-dessous."],
  fallen: ["Hors du dohyo", "Le centre du robot est sorti de la piste virtuelle. Réinitialisez la scène pour un nouvel essai."],
};

const signed = n => (n > 0 ? "+" : "") + n;
function Motor({ name, value, max }) {
  return (
    <div className="rms-motor">
      <span>{name}</span><b>{signed(value)} %</b>
      <span className="rms-scale" aria-hidden="true"><i style={{ left: Math.min(50, 50 + value / 2) + "%", width: Math.abs(value / 2) + "%" }}/></span>
      <small>Pololu {signed(pwm(value, max))}</small>
    </div>
  );
}

// Before the start, describe the current readings without advancing the controller.
function preview(sensors) {
  const [left, right, side] = sensors.sharp.map((cm, i) => cm <= beams[i].range);
  if (left && right) return ["Orange est en face", "Les deux capteurs avant le repèrent. Le robot peut foncer tout droit."];
  if (left || right) return ["Orange est en face", "Seul le capteur avant " + (left ? "gauche" : "droit") + " le repère. Notre robot doit corriger sa trajectoire."];
  if (side) return ["Orange est à droite", "Le capteur latéral le repère. Notre robot doit pivoter pour lui faire face."];
  if (sensors.line.some(value => value < THRESHOLD)) return ["Bordure en vue", "Les capteurs sous le robot repèrent la ligne blanche. Il doit reculer pour éviter la sortie."];
  return ["Orange est hors de vue", "Notre robot va tourner sur lui-même pour le chercher."];
}

function decision(s, orbit, show) {
  const { phase } = s.drive;
  if (s.fallen) return decisions.fallen;
  if (phase === "waiting") return preview(s.sensors);
  if (phase === "stop" && !s.low) return ["Batterie rétablie", "Relancez la simulation pour envoyer un nouveau signal de départ."];
  if (phase === "stop") return decisions.stop;
  if (orbit) {
    const gap = orbit.gap.toFixed(1).replace(".", ",");
    const path = show ? "le cercle pointillé" : "sa trajectoire";
    return ["Recul en cercle", `Le capteur arrière manquera le blanc de ${gap} cm. Placez Orange sur ${path} pour dévier le robot ou réinitialisez la piste.`];
  }
  if (s.out) return ["Orange est sorti", "Replacez Orange sur la piste pour continuer."];
  if (phase === "attack" && s.contact) return ["Au contact", "Notre robot pousse Orange vers la bordure pour le faire sortir du cercle."];
  return decisions[phase];
}

function Decision({ s, orbit, show }) {
  const [title, explanation] = decision(s, orbit, show);
  return (
    <div className="rms-decision" role="status" aria-atomic="true">
      <h3>{title}</h3>
      <p>{explanation}</p>
    </div>
  );
}

function Telemetry({ s }) {
  const d = s.drive;
  return (
    <>
      <div className="rms-readings">
        <div><span>Sharp <small>· en cm</small></span>
          {["Av. G", "Av. D", "Droit"].map((label, i) => {
            const distance = s.sensors.sharp[i];
            return <b key={label} data-on={distance <= beams[i].range}><small>{label}</small>{distance === 80 ? "—" : distance}</b>;
          })}
        </div>
        <div><span>CNY70 <small>· sol</small></span>
          {["Av. G", "Av. D", "Arrière"].map((label,i) => {
            const white = s.sensors.line[i] < THRESHOLD;
            return <b key={label} data-on={white}><small>{label}</small>{white ? "Blanc" : s.sensors.line[i] === 1023 ? "Vide" : "Noir"}</b>;
          })}
        </div>
      </div>
      <div className="rms-motors">
        <Motor name="Gauche" value={d.left} max={MAX_PWM[0]}/>
        <Motor name="Droite" value={d.right} max={MAX_PWM[1]}/>
      </div>
      <p className="rms-motor-note">{d.transition === "inversion" ? "Pause de 100 ms avant inversion" :
        d.transition === "ramp" ? "Demi-consigne pendant 50 ms" :
        d.phase === "waiting" || d.phase === "stop" ? "Commandes signées sur l’échelle Pololu ±400" :
        `${s.contact ? "En contact" : "Simulation"} · ${s.speed.toFixed(1).replace(".", ",")} cm/s · ${signed(Math.round(s.spin * 180 / Math.PI))} °/s`}</p>
    </>
  );
}

export default function Simulation() {
  const [scenario, setScenario] = useState("duel");
  const model = useRef(null);
  if (!model.current) model.current = recording(scene("duel"));
  const [s, setState] = useState(() => model.current.snapshot());
  const [moved, setMoved] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [slow, setSlow] = useState(false);
  const [show, setShow] = useState(true);
  const stage = useRef(null);
  function display() {
    setState(model.current.snapshot());
  }
  function reset(id) {
    setScenario(id);
    setMoved(false);
    setPlaying(false);
    model.current = recording(scene(id));
    display();
  }
  function move(x, y) {
    const { tx, ty } = model.current.value;
    model.current.change(m => place(m, x, y));
    if (!moved && (model.current.value.tx !== tx || model.current.value.ty !== ty)) setMoved(true);
    display();
  }
  function play() {
    if (s.fallen) return reset(scenario);
    if (!playing) model.current.resume();
    setPlaying(!playing);
  }
  function step() {
    const m = model.current.value;
    model.current.resume();
    for (let i = 0; i < 50 / STEP && !finished(m); i++) model.current.next();
    display();
  }

  useEffect(() => {
    if (!playing) return;
    let frame, last, lastDraw, pending = 0;
    function draw(time) {
      const m = model.current.value;
      pending += Math.min(80, time - (last ?? time)) * PLAYBACK_RATE * (slow ? .25 : 1);
      last = time;
      while (pending >= STEP && !finished(m)) {
        model.current.next();
        pending -= STEP;
      }
      if (lastDraw !== m.time) {
        display();
        lastDraw = m.time;
      }
      if (finished(m)) setPlaying(false);
      else frame = requestAnimationFrame(draw);
    }
    const hide = () => { if (document.hidden) setPlaying(false); };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setPlaying(false);
    });
    observer.observe(stage.current);
    document.addEventListener("visibilitychange", hide);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", hide);
    };
  }, [playing, slow]);

  const orbit = missedOrbit(s);
  const waiting = s.drive.phase === "waiting";
  const stopped = s.drive.phase === "stop";
  return (
    <section className="rms-lab ink-sheet" id="banc" aria-labelledby="dohyo-title" tabIndex={-1}>
      <div className="site-wrap" onKeyDown={e => {
        if (e.key.toLowerCase() === "r" && !e.metaKey && !e.ctrlKey && !e.altKey && !e.repeat) reset(scenario);
      }}>
        <div className="rms-stage" ref={stage}>
          <div className="rms-sim-heading">
            <p className="rms-label">01 / Simulation interactive</p>
            <h2 id="dohyo-title">Sur le dohyo<span>.</span></h2>
            <p className="rms-instruction" id="dohyo-instruction">
              <strong>Faites glisser le robot orange</strong> ou touchez la piste pour le placer. Le violet se déplace seul.
            </p>
          </div>
          <div className="rms-playfield">
            <div className="rms-field-line"><span>Ø 77 cm</span><span>{(s.time / 1000).toFixed(2).replace(".", ",")} s</span></div>
            <Dohyo state={s} show={show} move={move} orbit={orbit} hint={waiting && !moved}/>
            <div className="rms-field-line"><span>Notre robot</span><span>{s.out ? "Orange sorti" : "Adversaire"}</span></div>
          </div>
          <div className="rms-panel">
            <div className="rms-controls">
              <button className="rms-start" disabled={stopped && (s.low || playing)} onClick={play}>
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d={playing ? "M3 2h3v12H3zM10 2h3v12h-3z" : "M3 1l11 7-11 7z"}/>
                </svg>
                {s.fallen ? "Replacer le robot" : playing ? "Pause" : waiting ? "Lancer la simulation" : stopped ? "Relancer" : "Reprendre"}
              </button>
              <button className="rms-again" onClick={() => reset(scenario)} aria-label="Réinitialiser la simulation" aria-keyshortcuts="R" title="Réinitialiser (R)">
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 3v5h5M3 8a7 7 0 1 1 .7 5"/>
                </svg>
                Réinitialiser
              </button>
            </div>
            <Decision s={s} orbit={orbit} show={show}/>
            <div className="rms-positions">
              <p id="rms-positions-title">Positions de départ</p>
              <div className="rms-choices" role="group" aria-labelledby="rms-positions-title">
                {Object.entries(situations).map(([id, name]) =>
                  <button key={id} aria-pressed={!moved && id === scenario} onClick={() => reset(id)}>{name}</button>)}
              </div>
            </div>
            <details className="rms-details rms-tools">
              <summary>Capteurs, moteurs et ralenti</summary>
              <div className="rms-tool-grid">
                <div>
                  <div className="rms-options">
                    <button aria-pressed={slow} onClick={() => setSlow(!slow)}>Ralenti ×0,25</button>
                    <button onClick={step} disabled={playing || stopped || s.fallen} title={waiting ? "Envoyer le départ IR et avancer de 50 millisecondes" : "Avancer de 50 millisecondes"}>+50 ms</button>
                  </div>
                  <label className="rms-rewind">
                    <span>Historique</span>
                    <input type="range" min="0" max={Math.max(1, s.count - 1)} step="1" value={s.cursor}
                      disabled={s.count < 2} onPointerDown={() => setPlaying(false)} aria-label="Revenir à une décision" aria-valuetext={(s.time / 1000).toFixed(2) + " secondes"}
                      onChange={e => {
                        setPlaying(false);
                        model.current.seek(e.target.valueAsNumber);
                        display();
                      }}/>
                    <span>{s.cursor < s.count - 1 ? "−" + ((s.until - s.time)/1000).toFixed(2).replace(".", ",") + " s" : "Direct"}</span>
                  </label>
                  <p className="rms-copy">En pause, remontez jusqu’à 12 secondes en arrière ou avancez par pas de 50 ms.</p>
                  <div className="rms-options">
                    <button aria-pressed={show} onClick={() => setShow(!show)}>Afficher les capteurs</button>
                    <button aria-pressed={s.low} disabled={waiting || s.fallen} onClick={() => {
                      model.current.change(m => {
                        m.low = !m.low;
                        m.sensors = { ...m.sensors, low: m.low };
                      });
                      display();
                    }}>{s.low ? "Rétablir la batterie" : "Batterie faible"}</button>
                  </div>
                </div>
                <div className="rms-instruments">
                  <Telemetry s={s}/>
                </div>
              </div>
            </details>
          </div>
        </div>
        <details className="rms-details rms-guide">
          <summary>Que reproduit la simulation ?</summary>
          <div>
            <p>Le bouton de lancement simule le signal infrarouge de départ. La démonstration tourne à vitesse double. Elle reprend la ronde des essais sur maquette et donne la priorité à la cible dès sa détection, même pendant un recul. Le programme Arduino d’origine est détaillé plus bas.</p>
            <p>Chaque lecture écarte une première conversion puis retient la médiane de cinq mesures. On estime à 6,5 ms un tour de boucle sans manœuvre et à 5,9 ms l’intervalle entre deux lectures arrière en recul asymétrique.</p>
            <p>Les CNY70 distinguent la couronne blanche de 2,5 cm du noir et du vide. Après une approche rasante, le capteur arrière peut décrire un cercle entièrement sur le noir. Le cercle pointillé montre alors la trajectoire prévue du capteur arrière A2 si les vitesses restent constantes. Sans détection du blanc ou de la cible, le recul continue sans limite de temps. Utilisez « Réinitialiser » ou la touche R dans le simulateur pour recommencer.</p>
            <p>Les Sharp regardent devant et à droite. Leur mesure se renouvelle environ toutes les 38 ms. Sous 10 cm, la simulation retient 10 cm par approximation. Un tiret signale une cible hors portée. Les indicateurs restent visibles pendant les pauses du programme.</p>
            <p>Les roues de 69 mm entraînent le robot autour de leur axe décalé. L’entraxe, la position exacte des capteurs, l’inertie, le glissement et la résistance d’Orange sont estimés. Les vitesses affichées sont simulées, avec les rotations à droite comptées positivement. Orange reste passif et sort quand son centre dépasse le disque.</p>
          </div>
        </details>
      </div>
    </section>
  );
}
