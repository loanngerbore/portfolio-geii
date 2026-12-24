import { memo, useRef } from "react";
import { beams, floorPoints, spread } from "./arena.js";
import { AXLE, RADIUS, TRACK, TREAD, WHEEL, WHITE } from "./physics.js";
import { THRESHOLD } from "./controller.js";

const deg = a => a * 180 / Math.PI;
const cm = value => value * 10;

const Chassis = memo(function Chassis({ opponent = false }) {
  // Same axle, tyre and sensor geometry as the solver, in SVG millimetres.
  const wheelX = cm((TRACK - TREAD) / 2), wheelY = cm(AXLE - WHEEL / 2);
  return (
    <g>
      <rect x="-45" y="-36" width="90" height="89" rx="9" fill="#060709" opacity=".8"/>
      <path d="M-40 39V-42H40V39L34 46H-34Z" fill="#17181a" stroke="#ad8562" strokeWidth="2"/>
      <path d="M-36 -48H36L39 -32H-39Z" fill={opponent ? "#ff6325" : "#a483d0"}/>
      <path d="M-36 -48H36" stroke="#ffeece" strokeWidth="2"/>
      <rect x="-30" y="-30" width="60" height="66" rx="3" fill="url(#rmsBoard)" stroke="#beb8a2"/>
      {[-1, 1].map(side => (
        <g key={side} transform={"scale(" + side + " 1)"}>
          <rect x={wheelX} y={wheelY} width={cm(TREAD)} height={cm(WHEEL)} rx="3" fill="url(#rmsRubber)" stroke="#777"/>
          <rect x={wheelX} y={wheelY + 4} width={cm(TREAD)} height={cm(WHEEL) - 8} fill="url(#rmsTread)"/>
          <rect x="9" y="-38" width="21" height="11" rx="1" fill="#161519" stroke="#796957"/>
          <rect x="12" y="-39" width="6" height="5" fill="#81818a"/>
          <rect x="21" y="-39" width="6" height="5" fill="#242b2f"/>
          <path d="M4 -16H11L21 -6V12L9 24V31M13 -24V-19L25 -7V14L12 27V33" fill="none" stroke="#c49654" strokeWidth="1.5"/>
          {[-22,29].map(y => <circle key={y} cx="25" cy={y} r="3" fill="#272728" stroke="url(#rmsSteel)" strokeWidth="2"/>)}
          <path d="M3 -33Q30 -17 14 0T21 22" stroke={side > 0 ? "#da5122" : "#f3ca69"} fill="none" strokeWidth="2.5"/>
        </g>
      ))}
      <rect x="-12" y="-5" width="24" height="31" rx="2" fill="#101214" stroke="#797568"/>
      <path d="M-14 -3V26M14 -3V26" strokeDasharray="2 2" stroke="#ddd3b1" strokeWidth="4"/>
      <path d="M-17 36H17V42H-17Z" fill="url(#rmsSteel)"/>
      {opponent ? <path d="M-28 25L0 -16L28 25H16L0 2L-16 25Z" fill="#ff6325"/> : <>
        <rect x={cm(beams[2].x) - 6} y={-cm(beams[2].y) - 11} width="9" height="22" fill="#131313" stroke="#aba59c"/>
        <circle cx="-10" cy="-19" r="6" fill="url(#rmsSteel)" stroke="#1b1916" strokeWidth="2"/>
        <path d="M-8 -9L0 -19L8 -9" fill="none" stroke="#fff" strokeWidth="3.5"/>
        <text y="17" fontSize="16" fontWeight="800" textAnchor="middle" fill="#fff">32</text>
      </>}
    </g>
  );
});

const Disc = memo(function Disc() {
  return (
    <>
      <defs>
        <radialGradient id="rmsMat" cx="30%" cy="17%" r="90%">
          <stop stopColor="#383a3c"/><stop offset="1" stopColor="#191a1c"/>
        </radialGradient>
        <linearGradient id="rmsSteel" x2="1" y2=".6">
          <stop stopColor="#b5b4ac"/><stop offset=".45" stopColor="#fffef6"/><stop offset="1" stopColor="#b4b4af"/>
        </linearGradient>
        <linearGradient id="rmsBoard" x2=".4" y2="1">
          <stop stopColor="#664f38"/><stop offset="1" stopColor="#2b312b"/>
        </linearGradient>
        <linearGradient id="rmsRubber">
          <stop stopColor="#18191a"/><stop offset=".42" stopColor="#4a4948"/><stop offset=".6" stopColor="#252627"/><stop offset="1" stopColor="#070707"/>
        </linearGradient>
        <linearGradient id="rmsBeam" x1="0" x2="0" y1="1" y2="0">
          <stop stopColor="#ffa169" stopOpacity=".58"/><stop offset="1" stopColor="#ff6733" stopOpacity=".07"/>
        </linearGradient>
        <pattern id="rmsTread" width="14" height="4" patternUnits="userSpaceOnUse"><path d="M0 0H14" stroke="#000" strokeWidth="2.4"/></pattern>
        <clipPath id="rmsClip"><circle r={cm(WHITE)}/></clipPath>
        <pattern id="rmsGrid" width="50" height="50" x="-25" y="-25" patternUnits="userSpaceOnUse">
          <circle cx="25" cy="25" r="1.2" fill="#fff" opacity=".21"/>
        </pattern>
      </defs>
      <circle r="389" cy="11" fill="#07080a" />
      <circle r="386" cy="6" fill="#686a6b" />
      <circle r={cm(RADIUS)} fill="url(#rmsSteel)"/>
      <circle r="381" fill="#f2f1e9"/>
      <circle r={cm(WHITE)} fill="url(#rmsMat)"/>
      <circle r={cm(WHITE)} fill="url(#rmsGrid)"/>
      <g fill="none" stroke="#fff">
        <path d="M0 -360V360M-360 0H360" strokeOpacity=".12" strokeDasharray="5 7"/>
        {Array.from({ length: 120 }, (_, i) =>
          <path key={i} d={i % 5 ? "M0 -349v5" : "M0 -349v13"} transform={"rotate(" + i * 3 + ")"} strokeOpacity={i % 5 ? ".2" : ".5"} strokeWidth={i % 5 ? 1 : 2}/>)}
        <path d="M0 -12V12M-12 0H12" strokeWidth="2" strokeOpacity=".6"/>
      </g>
      <text y="282" fill="#ffffff55" textAnchor="middle" letterSpacing="4" fontFamily="var(--mono)" fontSize="16">EQ32</text>
    </>
  );
});

export default function Dohyo({ state: s, show, move, orbit, hint }) {
  const pointer = useRef(null);
  const position = "translate(" + cm(s.x) + " " + cm(s.y) + ") rotate(" + deg(s.angle) + ")";
  function locate(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    return [(e.clientX - rect.left) / rect.width * 84 - 42, (e.clientY - rect.top) / rect.height * 84 - 42];
  }
  function down(e) {
    if (!e.isPrimary || e.button !== 0) return;
    const [x, y] = locate(e);
    if (Math.hypot(x, y) > 42) return;
    pointer.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function drag(e) {
    if (pointer.current !== e.pointerId) return;
    const [x, y] = locate(e);
    if (Math.hypot(x, y) <= 42) move(x, y);
  }
  function keyboard(e) {
    const delta = {ArrowUp: [0,-1], ArrowDown: [0,1], ArrowLeft: [-1,0], ArrowRight: [1,0]}[e.key];
    if (!delta) return;
    e.preventDefault();
    const step = e.shiftKey ? 5 : 2;
    move(s.tx + delta[0] * step, s.ty + delta[1] * step);
  }
  return (
    <svg className="rms-disc" viewBox="-420 -420 840 840" role="group" tabIndex="0"
      aria-label="Dohyo interactif. Les flèches déplacent le robot orange, Maj pour un grand pas."
      aria-describedby="dohyo-instruction"
      onKeyDown={keyboard} onPointerDown={down} onPointerMove={drag} onPointerUp={drag}
      onLostPointerCapture={() => { pointer.current = null; }}>
      <Disc />
      <g clipPath="url(#rmsClip)">
        <polyline points={s.trail.map(([x, y]) => cm(x) + "," + cm(y)).join(" ")}
          fill="none" stroke="#fdfcf8" strokeWidth="2.6" opacity=".56" strokeDasharray="4 7"/>
        {show && orbit && <circle cx={cm(orbit.x)} cy={cm(orbit.y)} r={cm(orbit.rear)}
          fill="none" stroke="#ffab70" strokeWidth="2.6" strokeDasharray="5 7"/>}
        {show && <g transform={position}>
          {beams.map(({x,y,direction, range}, i) => {
            const hit = s.sensors.sharp[i] <= range;
            const len = cm(hit ? Math.min(s.distances[i], range) : range);
            const w = len * Math.tan(spread);
            return (
              <g key={i} transform={"translate(" + cm(x) + " " + -cm(y) + ") rotate(" + deg(direction) + ")"}>
                <path d={"M0 0L" + -w + " " + -len + "h" + w*2 + "Z"}
                  fill="url(#rmsBeam)" stroke="#ff8c56" strokeWidth="1.8" opacity={hit ? 1 : .55}/>
                {hit && <path d={"M0 0V" + -len} stroke="#ffab70" strokeDasharray="6 4" strokeWidth="3"/>}
              </g>
            );
          })}
        </g>}
      </g>
      <g transform={"translate(" + cm(s.tx) + " " + cm(s.ty) + ")"} opacity={s.out ? .33 : 1}>
        {hint && <g aria-hidden="true" className="rms-move-hint">
          <text y={s.ty > s.y ? 130 : -110} textAnchor="middle" fill="#fff" fontSize="27" fontWeight="680">Déplacer</text>
          <path d="M-76 0h-26l10-10m-10 10 10 10M76 0h26l-10-10m10 10-10 10"
            fill="none" stroke="#ff9666" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
        </g>}
        <circle className="rms-drag-handle" r="67" fill="none" stroke="#ff8556" strokeWidth="2.5" strokeDasharray="6 6"/>
        <g transform={"rotate(" + deg(s.targetAngle) + ")"}><Chassis opponent/></g>
      </g>
      <g transform={position}>
        <Chassis/>
        {show && floorPoints.map(([x,y], i) => (
          <circle key={i} cx={cm(x)} cy={-cm(y)} r={s.sensors.line[i] < THRESHOLD ? 10 : 5}
            fill={s.sensors.line[i] < THRESHOLD ? "#ff5619" : "#fbfaf5"} stroke="#171819" strokeWidth="2"/>
        ))}
      </g>
    </svg>
  );
}
