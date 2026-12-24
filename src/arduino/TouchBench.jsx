import { useEffect, useRef, useState } from "react";
import { initial, press, resume, sampleAt } from "./touch.js";

function Display({ state, grid }) {
  const { phase, score, rows } = state;
  return (
    <svg viewBox="0 0 240 320" aria-hidden="true" className="tft-pixels">
      {grid && (phase === "menu" || phase === "play") &&
        <path d="M60 0v320M120 0v320M180 0v320M0 80h240M0 160h240M0 240h240" stroke="#617c96" strokeDasharray="3 3"/>}
      {phase === "menu" && <>
        <text x="10" y="23" fill="#163594">GEII</text>
        <text x="120" y="114" textAnchor="middle">TAP THE SCREEN</text>
        <text x="120" y="144" textAnchor="middle">TO START</text>
        <text x="10" y="307" fontSize="10">ARDUINO - Loann GERBORE</text>
      </>}
      {phase === "play" && <>
        {rows.map((col, row) => <rect key={row} x={col * 60} y={row * 80} width="60" height="80"/>)}
        {grid && <rect x={rows[3] * 60 + 1.5} y="241.5" width="57" height="77" fill="none" stroke="#ff7335" strokeWidth="3"/>}
        <text x="228" y="30" textAnchor="end" fill="#ed3327">{score}</text>
      </>}
      {(phase === "ten" || phase === "lost") &&
        <g textAnchor="middle" fill={phase === "ten" ? "#fff" : "#18256e"} fontSize="26">
          <text x="120" y="122">{phase === "ten" ? "BIEN JOUE" : "PERDU"}</text>
          <text x="120" y="179">{phase === "ten" ? "SCORE" : "Score"} : {score}</text>
        </g>}
    </svg>
  );
}

function feedback({ phase, score, last }) {
  if (phase === "lost") return "Appui hors de la case. Retour au menu…";
  if (phase === "ten") return "Bien joué ! La partie reprend dans une seconde.";
  if (phase === "menu") return last ? "Touchez l’écran pour rejouer." : "Touchez l’écran pour commencer.";
  return score ? "Bonne case. Les blocs descendent." : "Touchez la case noire du bas.";
}

export default function TouchBench() {
  const [state, setState] = useState(initial);
  const [grid, setGrid] = useState(false);
  const ready = useRef(0);
  const { phase, score, rows, last } = state;

  useEffect(() => {
    if (phase !== "ten" && phase !== "lost") return;
    const timer = window.setTimeout(() => {
      ready.current = phase === "ten" ? performance.now() + 300 : 0;
      setState(resume);
    }, phase === "ten" ? 1000 : 2000);
    return () => window.clearTimeout(timer);
  }, [phase]);

  function send(x, y) {
    if (phase === "ten" || phase === "lost" || performance.now() < ready.current) return;
    ready.current = performance.now() + 300;
    setState(press(state, sampleAt(x, y), Math.floor(Math.random() * 4)));
  }

  function touch(event) {
    if (event.detail === 0) {
      // Space, Enter and assistive activation press the target's centre.
      send(rows[3] * 60 + 30, 280);
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.floor((event.clientX - rect.left) * 240 / rect.width);
    const y = Math.floor((event.clientY - rect.top) * 320 / rect.height);
    if (x >= 0 && x < 240 && y >= 0 && y < 320) send(x, y);
  }

  function keyDown(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    if (/^[1-4]$/.test(event.key)) {
      event.preventDefault();
      send((Number(event.key) - 1) * 60 + 30, 280);
    }
  }

  return (
    <section className="ink-sheet tft-bench" id="banc" aria-labelledby="tft-test-title">
      <div className="site-wrap tft-bench-inner" id="exploration" onKeyDown={keyDown}>
        <div className="tft-instructions" id="preuve-principe-du-jeu">
          <p className="tft-label">01 / Simulation · Écran tactile</p>
          <h2 id="tft-test-title">Un appui, un point<span>.</span></h2>
          <p className="tft-copy">Touchez la case noire du bas pour faire descendre les blocs. Un appui à côté termine la partie.</p>
        </div>
        <div className="tft-stage">
          <div className="tft-board">
            <div className="tft-header" aria-hidden="true"><i/><i/></div>
            <div className="tft-bezel">
              <button type="button" className="tft-screen" data-phase={phase}
                aria-label={phase === "play" ? "Écran tactile. Cible en colonne " + (rows[3]+1) + " sur 4. Touches 1 à 4 ou Entrée pour valider." : feedback(state)}
                aria-disabled={phase === "lost" || phase === "ten"} onClick={touch}>
                <Display state={state} grid={grid}/>
              </button>
            </div>
            <div className="tft-usb" aria-hidden="true"/>
          </div>
        </div>
        <div className="tft-controls">
          <div className="tft-readings">
            <div><span>Dernier appui · px</span>
              <strong>{last ? "X " + last.x + " · Y " + last.y : "X — · Y —"}</strong>
            </div>
            <div><span>Score</span><strong>{score}</strong></div>
          </div>
          <output aria-live="polite">
            {grid && last && phase === "play"
              ? <>Capteur simulé · p.x {last.px} · p.y {last.py}</>
              : feedback(state)}
            <span className="sr-only"> Score {score}.</span>
          </output>
          <div className="tft-buttons">
            <button type="button" aria-pressed={grid} onClick={() => setGrid(!grid)}>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" stroke="currentColor" fill="none">
                <path d="M1 1h14v14H1zM1 6h14M1 10h14M6 1v14M10 1v14"/>
              </svg>
              {grid ? "Masquer la grille" : "Afficher la grille"}
            </button>
            <button type="button" onClick={() => { ready.current = 0; setState(initial); }}>
              <span aria-hidden="true">↺</span> Réinitialiser
            </button>
          </div>
          <p className="tft-keys">Au clavier, sélectionnez l’écran et utilisez les touches 1 à 4.</p>
        </div>
      </div>
    </section>
  );
}
