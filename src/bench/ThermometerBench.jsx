import { readThermometer } from "./logic.js";
import { Control, SourceNote } from "./Controls.jsx";
import { formatTemp } from "../tdb/board.js";
import "./bench.css";

const indicator = state => state === null ? "?" : Number(state);
const states = [
  ["cold", "Froide", "#88caff", 80],
  ["warm", "Tiède", "#8ce1be", 184],
  ["hot", "Chaude", "#ff9588", 288],
];

function Comparator({ y, inverted, label }) {
  return (
    <g transform={`translate(205 ${y})`} className="thermo-chip">
      <path d="M0 -43 L79 0 L0 43 Z" />
      <text x="9" y="-10">{inverted ? "−" : "+"}</text>
      <text x="9" y="23">{inverted ? "+" : "−"}</text>
      <text x="46" y="-32" className="thermo-small">{label}</text>
    </g>
  );
}

function Circuit({ voltage, output, reversed }) {
  const values = states.map(([key, label]) => label + " " + indicator(output[key])).join(", ");
  return (
    <svg viewBox="0 0 606 368" role="img" aria-label={`Comparateurs et porte NOR. ${values}.`} className="thermo-schematic">
      <defs>
        <radialGradient id="led-glass" cx="36%" cy="28%" r="65%">
          <stop stopColor="#fff" stopOpacity=".84" />
          <stop offset=".36" stopColor="#fff" stopOpacity=".18" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className="thermo-trace">
        <path d="M56 64 H205 M56 304 H205" />
        <path className="thermo-input" d="M60 184 H163 V96 H205 M163 184 V272 H205" />
        {[[56,64],[56,304],[60,184],[163,184]].map(([x,y]) =>
          <circle key={x + "-" + y} cx={x} cy={y} r="4" fill="currentColor"/>)}
      </g>
      <text x="46" y="50">360 mV</text>
      <text x="46" y="335">390 mV</text>
      <text x="46" y="144" className="thermo-small">LM35DZ</text>
      <text x="46" y="170" className="thermo-input">{voltage} mV</text>
      <Comparator y={80} label="U1:A" />
      <Comparator y={288} label="U1:B" inverted={reversed} />
      <g className="thermo-chip">
        <path d="M358 150 Q390 150 415 184 Q390 218 358 218 Q380 184 358 150 Z" />
        <circle cx="421" cy="184" r="6" />
        <text className="thermo-small" x="355" y="135">NOR</text>
      </g>
      {states.map(([key, label, tint, y]) => {
        const value = output[key];
        const path = key === "cold" ? "M284 80 H501 M317 80 V168 H366"
          : key === "hot" ? "M284 288 H501 M317 288 V200 H366" : "M427 184 H501";
        return (
          <g key={key} style={{ "--led": tint }} data-value={indicator(value)} className="thermo-channel">
            <g className="thermo-trace">
              <path d={path} />
              {value && <path className="thermo-pulse" d={path} />}
              {key !== "warm" && <circle cx="317" cy={y} r="4" fill="currentColor" />}
            </g>
            <text x="464" y={y - 12}>{indicator(value)}</text>
            <circle className="thermo-ring" cx="523" cy={y} r="22" />
            <circle className="thermo-led" cx="523" cy={y} r="14" />
            <circle cx="523" cy={y} r="14" fill="url(#led-glass)" />
            <text x="523" y={y + 49} textAnchor="middle">{label}</text>
          </g>
        );
      })}
    </svg>
  );
}

function explain({ cold, warm, hot }, reversed) {
  if (cold === null || hot === null) return "Au seuil exact, les tensions sont égales. La sortie du comparateur est indéterminée dans ce modèle.";
  if (reversed && cold) return "Les deux voyants extrêmes s’allument ensemble. Avec ses entrées inversées, U1:B réagit sous 390 mV.";
  if (reversed && hot) return "Le voyant rouge s’allume sous le seuil chaud. Inversez de nouveau les entrées de U1:B pour corriger cette erreur.";
  if (reversed) return "Le voyant vert s’allume au-dessus de 390 mV. U1:B compare les tensions dans le mauvais sens.";
  if (warm) return "Les deux comparateurs sont à 0. La porte NOR passe à 1 et allume le voyant vert.";
  return cold ? "Sous 360 mV, U1:A passe à 1. Le voyant bleu s’allume et la porte NOR reste à 0."
    : "Au-dessus de 390 mV, U1:B passe à 1. Le voyant rouge s’allume et la porte NOR reste à 0.";
}

export default function ThermometerBench({ document, voltage, setVoltage, reversed, setReversed }) {
  const output = readThermometer(voltage, reversed);
  const lit = states.filter(([key]) => output[key]);
  const unknown = output.cold === null || output.hot === null;
  const status = unknown ? "Au seuil" : lit.length > 1 ? "Deux voyants" : "Eau " + lit[0][1].toLowerCase();
  return (
    <section id="banc" className="bench site-wrap" aria-labelledby="bench-title" tabIndex={-1}
      style={{ "--lamp": unknown || lit.length > 1 ? "var(--accent)" : lit[0][2] }}>
      <div className="bench-head">
        <p className="tdb-label">01 / Simulation interactive</p>
        <h2 id="bench-title">Quelle couleur s’allume<span> ?</span></h2>
        <p>Faites varier la température de l’eau. Suivez le signal de la sonde jusqu’au voyant qui s’allume.</p>
      </div>
      <div className="bench-controls">
        <Control label="Température" min={320} max={430} value={voltage} onChange={setVoltage} display={formatTemp(voltage)}>
          <div className="thermo-scale" aria-hidden="true">
            <span>32°</span><span>36°</span><span>39°</span><span>43°</span>
          </div>
        </Control>
        <div className="tdb-tabs" role="group" aria-label="Températures d’essai">
          {[35,37,40].map((value,i) => (
            <button type="button" key={value} aria-pressed={voltage === value * 10} onClick={() => setVoltage(value * 10)}>
              <i style={{ background: states[i][2] }}/>{value} °C
            </button>
          ))}
        </div>
        <p className="bench-response" role="status">{explain(output, reversed)}</p>
        <button type="button" className="tdb-fault" aria-pressed={reversed} onClick={() => setReversed(!reversed)}>
          <svg width="20" height="18" viewBox="0 0 20 18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M1 4h3c6 0 6 10 12 10h3m-4-4 4 4-4 4M1 14h3q2 0 4-2m4-6q2-2 4-2h3m-4-4 4 4-4 4" />
          </svg>
          {reversed ? "Corriger le câblage" : "Reproduire l’erreur de câblage"}
        </button>
      </div>
      <div className="bench-visual">
        <div className="bench-screen thermo-view">
          <div className="bench-state" data-off={reversed}>
            <span className="bench-lamp" />{reversed ? "U1:B · entrées inversées" : status}
          </div>
          <Circuit voltage={voltage} output={output} reversed={reversed} />
        </div>
      </div>
      <div className="bench-readings thermo-readings">
        <div>Capteur <strong>{voltage} mV</strong></div>
        <div>Seuil bas <strong>360 mV</strong></div>
        <div>Seuil haut <strong>390 mV</strong></div>
      </div>
      <SourceNote document={document} page={23}>
        Modèle idéal aux seuils du cahier des charges. Le diagnostic inverse les entrées de U1:B en conservant la porte NOR finale.
      </SourceNote>
    </section>
  );
}
