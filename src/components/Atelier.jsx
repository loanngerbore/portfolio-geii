import { memo, useRef, useState } from "react";
import { projectMeta } from "../data/projectRoutes.js";
import { Arrow } from "./Icons.jsx";
import "./atelier.css";

const sumo = "/projets/" + projectMeta["Robot Mini-Sumo"].slug;
const kart = "/projets/" + projectMeta["Projet Kart à Hélice"].slug;
const size = 1254;
const percent = n => (n / size * 100).toFixed(3) + "%";

// Coordinates in the shared frame of the studio image and the line drawing.
// Masks separate the layers. Tighter hit outlines keep the empty space draggable.
const pieces = [
  {
    label: "Kart à hélice", action: "Piloter le kart à hélice", href: kart + "#banc",
    outline: `M224 440L271 431V410L305 405C300 322 403 256 476 336L531 299L603 323
      L576 351L610 350L623 335L665 330Q682 277 729 260L762 210L850 235
      C830 89 901 2 996 4L1074 9C1218 39 1261 284 1146 364V394
      C1248 484 1081 654 992 515L955 502L771 531C759 652 596 676 567 554
      L519 564V593L474 602L442 585V601L388 613L224 502Z`,
    point: [539, 344], elbow: [392, 161], edge: 82,
    mask: [[0,0],[1254,0],[1254,552],[1090,569],[858,543],[775,649],[554,635],[473,600],[0,640]],
  },
  {
    label: "Mini-Sumo", action: "Essayer le Mini-Sumo sur le dohyo", href: sumo + "#banc",
    outline: `M147 843Q176 701 295 706Q317 637 391 656C432 582 561 594 595 673
      L695 704V755L661 776Q707 796 718 862C914 907 994 983 982 1064
      C973 1222 663 1286 370 1227C143 1186 3 1097 7 968Q2 888 147 843Z`,
    point: [269, 802], elbow: [167, 598], edge: -45,
    mask: [[0,640],[473,600],[554,635],[775,649],[713,821],[737,843],[1254,980],[1254,1254],[0,1254]],
  },
  {
    label: "Carte EQ32", action: "Explorer la carte EQ32 en 3D", href: sumo + "#carte",
    outline: "M713 822L878 558L1208 582L1230 601L1112 886L1090 927L875 886L866 862L716 835Z",
    point: [946, 773], elbow: [994, 1019], edge: 1284,
    mask: [[775,649],[858,543],[1090,569],[1254,552],[1254,980],[737,843],[713,821]],
  },
].map(piece => ({
  ...piece,
  clipPath: "polygon(" + piece.mask.map(([x,y]) => percent(x) + " " + percent(y)).join(",") + ")",
}));

const Guides = memo(function Guides() {
  return (
    <svg className="drawing-guides" viewBox="0 0 1254 1254" fill="none" stroke="currentColor" aria-hidden="true">
      <g transform="translate(495 1026) rotate(6)">
        <ellipse rx="520" ry="237"/>
        <ellipse rx="539" ry="252" strokeDasharray="3 12"/>
        <path d="M-620 0H636M0 -282V287" strokeDasharray="46 10 5 10"/>
      </g>
      <g transform="translate(992 211) rotate(-12)">
        <ellipse rx="158" ry="218"/>
        <ellipse rx="176" ry="241" strokeDasharray="22 8 4 8" />
        <path d="M0 -267V255M-241 0H278" strokeDasharray="42 9 5 9"/>
        {Array.from({ length: 80 }, (_, i) => {
          const a = i * Math.PI / 40;
          const x = Math.cos(a), y = Math.sin(a);
          const length = i % 5 === 0 ? 20 : 8;
          return <line key={i} x1={x*158} y1={y*218} x2={x*(158+length)} y2={y*(218+length)} />;
        })}
      </g>
      <path d="M-95 1228 1233 -33" strokeDasharray="64 9 10 9" />
      <path d="M18 331h22m-11-11v22m615-291h22m-11-11v22m579 697h22m-11-11v22" strokeWidth="2"/>
    </svg>
  );
});

const Piece = memo(function Piece({ piece, index, hidden }) {
  const { label, action, href, point: [x,y], elbow: [k,h], edge, clipPath } = piece;
  const right = edge > k;
  const align = right ? { marginRight: percent(size - edge) } : { marginLeft: percent(edge) };
  return (
    <div className="drawing-piece" style={{ justifyContent: right ? "flex-end" : "flex-start" }}>
      <div className="drawing-art" style={{ clipPath }} aria-hidden="true">
        <img className="drawing-metal" alt="" src="/vol/atelier.webp" width={size} height={size} fetchPriority="high" />
        <img className="drawing-lines" alt="" src="/vol/atelier.svg" width={size} height={size} />
      </div>
      <a className="drawing-link" href={href} draggable={false} aria-label={action} hidden={hidden}
        style={{ ...align, marginBottom: percent(size - h) }}>
        <svg className="drawing-leader" viewBox="0 0 1254 1254" fill="none" aria-hidden="true">
          <path className="drawing-hit" d={piece.outline} stroke="none" />
          <path d={`M${edge} ${h}H${k}L${x} ${y}`} />
        </svg>
        <span className="drawing-number" aria-hidden="true">0{index + 1}</span> {label}
        <Arrow direction="diagonal" size={14} />
        <span className="drawing-pin" style={{ left: percent(x), top: percent(y) }} />
      </a>
    </div>
  );
});

export default function Atelier() {
  const [cut, setCut] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef(null);
  const lines = cut >= 50;
  const split = cut > 0 && cut < 100;

  function start(event) {
    if (!event.isPrimary || event.button !== 0 || event.target.closest("button")) return;
    drag.current = { x: event.clientX, y: event.clientY, id: event.pointerId, moved: false };
    // A tap belongs to the native link until the gesture becomes a horizontal drag.
    const target = event.target.closest("a") || event.currentTarget;
    target.setPointerCapture(event.pointerId);
  }

  function slide(event) {
    const origin = drag.current;
    if (origin?.id !== event.pointerId) return;
    if (!origin.moved) {
      const dx = Math.abs(event.clientX - origin.x);
      const dy = Math.abs(event.clientY - origin.y);
      if (Math.max(dx, dy) < 6) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      if (dy > dx) {
        drag.current = null;
        return;
      }
      origin.moved = true;
      setDragging(true);
    }
    const box = event.currentTarget.getBoundingClientRect();
    const next = Math.round(100 * (event.clientX - box.left) / box.width);
    setCut(next < 5 ? 0 : next > 95 ? 100 : next);
  }

  function end(event) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
  }

  function step(event) {
    const keys = { ArrowRight: cut + 5, ArrowUp: cut + 5, ArrowLeft: cut - 5, ArrowDown: cut - 5, Home: 0, End: 100 };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    setCut(Math.max(0, Math.min(100, keys[event.key])));
  }

  return (
    <div className="atelier" data-dragging={dragging} data-split={split}
      onPointerDown={start} onPointerMove={slide} onPointerUp={end} onPointerCancel={end}
      style={{ "--cut": cut + "%", "--shadow": 1 - cut / 100 }}>
      <Guides />
      {pieces.map((piece, index) => (
        <Piece key={piece.href} piece={piece} index={index} hidden={split || dragging} />
      ))}
      <div className="drawing-section" role="slider" tabIndex={0} aria-label="Comparer le dessin et la matière"
        title="Glisser pour comparer le dessin et la matière" aria-valuenow={cut}
        aria-valuetext={cut + " % en vue filaire"} aria-valuemin={0} aria-valuemax={100}
        onKeyDown={step}>
        <span aria-hidden="true" />
      </div>
      <button className="drawing-toggle" type="button" onClick={() => setCut(lines ? 0 : 100)}>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true">
          <circle cx="10" cy="10" r="8" />
          <path d="M10 2v16M10 10l6-5M10 14l8-7M10 18l8-7M10 6l3-3" />
        </svg>
        {lines ? "Vue matière" : "Vue filaire"}
      </button>
    </div>
  );
}
