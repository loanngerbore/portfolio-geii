import { useEffect, useRef, useState } from "react";
import Orbit from "../components/Orbit.jsx";
import { camera, movePoint, poseAt } from "./view.js";

const onKart=[["Récepteur",[50,37.5,8]]];

function annotate(svg, labels, view, command, width, height) {
  const anchors=labels.map(([,p,joint],i)=>({
    node:svg.children[i], pos:view.project(movePoint(p,joint,command)),
  })).sort((a,b)=>a.pos[0]-b.pos[0]);
  anchors.forEach(({node,pos:[x,y]},i)=>{
    const [line,dot,text]=node.children;
    const a=anchors.length===1 ? width*.48 : [55,width*.48,width-49][i];
    const b=i===1 ? height-14 : 16;
    line.setAttribute("d","M"+x+" "+y+" L"+a+" "+(b+(i===1?-12:12)));
    dot.setAttribute("cx",x);
    dot.setAttribute("cy",y);
    text.setAttribute("x",a);
    text.setAttribute("y",b);
  });
}

export default function BoardViewer({ board, command, progress, refresh, manual, focus, pick, step, showTracks, toggleTracks }) {
  const mounted=step===-1;
  const labels=mounted ? onKart : step===2 ? board.exploded : null;
  const annotations=useRef(null);
  const canvas = useRef(null);
  const pins = useRef(null);
  const state = useRef({});
  const [unavailable, setUnavailable] = useState(false);
  const [underside, setUnderside] = useState(false);
  const [plan, setPlan] = useState(false);

  useEffect(() => {
    // A flat or inverted view would hide the component separation.
    setPlan(false);
    setUnderside(false);
  },[step]);

  useEffect(() => {
    state.current = { command, labels, group:showTracks ? focus+1 : 0, underside, plan };
    refresh.current?.request();
  },[command,labels,focus,plan,underside,showTracks,refresh]);

  useEffect(() => {
    const node = canvas.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible=false, disposed=false, loading=false, renderer=null;
    let frame=0, last=0, flip=0, flat=0, p=progress.current;

    function request() {
      if (!frame && visible && renderer && !document.hidden) frame=requestAnimationFrame(draw);
    }
    function draw(time) {
      frame=0;
      if (!visible || !renderer || document.hidden) return;
      const width=node.clientWidth, height=node.clientHeight;
      if (!width || !height) return;
      const settings=state.current;
      const blend=reduce.matches || !last ? 1 : 1-Math.exp(-Math.min(time-last,48)/65);
      const approach = (v,target) => Math.abs(v-target)<.0008 ? target : v+(target-v)*blend;
      p=approach(p,progress.current);
      flip=approach(flip,+settings.underside);
      flat=approach(flat,+settings.plan);
      last=time;
      const {yaw,pitch}=manual.current.offset;
      if (manual.current.alignBoard(settings.underside,settings.plan,time,reduce.matches)) request();
      const pose=poseAt(p,yaw,pitch,flip,flat);
      const view=camera(board,pose,width,height,manual.current);
      renderer.draw(view,pose,settings.group,settings.command,width,height);
      if (annotations.current && settings.labels && annotations.current.children.length===settings.labels.length) {
        const ready=pose.mounted>.92 || pose.lift>.9;
        annotations.current.style.opacity=ready?"1":"0";
        if (ready) annotate(annotations.current,settings.labels,view,settings.command,width,height);
      }
      if (settings.group && pins.current) {
        board.circuits.forEach(({point},i) => {
          const pos = board.id==="emetteur" && i===0 ? movePoint(point,1,settings.command) : point;
          const [x,y]=view.project([pos[0],pos[1],view.ct<0 ? -1.6 : pos[2]]);
          const pin=pins.current.children[i];
          pin.hidden=x<0 || x>width || y<0 || y>height;
          pin.style.left=x+"px";
          pin.style.top=y+"px";
        });
      }
      if (p!==progress.current || flip!==+settings.underside || flat!==+settings.plan) request();
    }
    function fail() {
      if (disposed) return;
      setUnavailable(true);
      renderer?.dispose();
      renderer=null;
    }
    const observer=new IntersectionObserver(async ([entry]) => {
      visible=entry.isIntersecting;
      if (!visible) { last=0; return; }
      if (!loading) {
        loading=true;
        try {
          const {createBoardRenderer}=await import("./renderBoard.js");
          if (disposed) return;
          renderer=await createBoardRenderer(node,board);
          if (disposed) { renderer.dispose(); return; }
        } catch { fail(); }
      }
      request();
    },{rootMargin:"320px 0px"});
    observer.observe(node);
    const resize=new ResizeObserver(request);
    resize.observe(node);
    refresh.current={request,reset};
    node.addEventListener("webglcontextlost",fail);
    document.addEventListener("visibilitychange",request);
    return () => {
      disposed=true;
      refresh.current=null;
      resize.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange",request);
      node.removeEventListener("webglcontextlost",fail);
      cancelAnimationFrame(frame);
      renderer?.dispose();
    };
  },[board,progress,refresh,manual]);

  function reset() {
    manual.current.reset();
    setPlan(false);
    setUnderside(false);
    refresh.current?.request();
  }
  function turn(dx,dy) {
    setPlan(false);
    manual.current.turn(dx,dy);
    refresh.current?.request();
  }

  return (
    <div className="kah-view" data-orbit-frame="">
      {unavailable ? <figure className="kah-fallback">
        <img src={"/kah/essais/"+board.id+".jpg"} alt={board.photo}/>
        <figcaption>Photo du prototype · Vue 3D indisponible</figcaption>
      </figure> : <>
        <Orbit label={"Orientation · "+board.name} onTurn={turn} onReset={reset}
          controller={manual} free={step===3} redraw={() => refresh.current?.request()}>
          <canvas ref={canvas} role="img" aria-label={board.name+" en 3D. Glissez ou utilisez les flèches pour pivoter."}/>
        </Orbit>
        <div className="kah-tools">
          {mounted ? <span className="kah-mount-label">Sur le châssis</span> : <div className="kah-switch" role="group" aria-label={"Vue de la carte · "+board.name}>
            <button type="button" aria-pressed={!underside} onClick={() => setUnderside(false)}>Dessus</button>
            <button type="button" aria-pressed={underside} onClick={() => setUnderside(true)}>Dessous</button>
            <button type="button" aria-pressed={plan} onClick={() => setPlan(!plan)}>Plan</button>
          </div>}
          <button type="button" className="kah-track-toggle" aria-pressed={showTracks} onClick={toggleTracks}>Pistes</button>
        </div>
        {labels && <div className="kah-annotations" aria-hidden="true">
          <svg key={step} ref={annotations}>
            {labels.map(([label])=><g key={label}>
              <path/><circle r="3.1"/><text textAnchor="middle" dominantBaseline="middle">{label}</text>
            </g>)}
          </svg>
        </div>}
        <div className="kah-pins" ref={pins} hidden={!showTracks}>
          {board.circuits.map(({label},i) => (
            <button type="button" key={label} aria-label={"Isoler · "+label} title={label}
              aria-pressed={focus===i} onClick={() => pick(i)}>{i+1}</button>
          ))}
        </div>
        {showTracks ? <p className="kah-legend"><span>Face visible</span><span>Face opposée</span></p>
          : <p className="kart-drag">Glisser pour pivoter</p>}
      </>}
    </div>
  );
}
