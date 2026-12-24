import { useEffect, useRef, useState } from "react";
import Orbit from "../components/Orbit.jsx";
import { Control } from "../bench/Controls.jsx";
import { readThermometer } from "../bench/logic.js";
import { camera, chapter, clamp, createBoardOrbit, poseAt, stages } from "../kah/view.js";
import { circuits, formatTemp, lamps, pcb } from "./board.js";

const captions = [
  ["La carte assemblée", "La sonde dépasse à gauche, les trois voyants sont alignés à droite. Changez la température pour voir la carte réagir."],
  ["Un tour complet", "Les broches traversent la plaque. Sélectionnez « Dessous » pour voir les soudures et le quadrillage du cuivre."],
  ["Pièce par pièce", "Les circuits intégrés se séparent de leurs supports. Plus bas, les résistances, les condensateurs et les broches se détachent de la plaque."],
];
const labels = [["Sonde", 5,28,20], ["Logique",62,46,27], ["Voyants",93,30,23]];

export default function BoardStory({ voltage, setVoltage, reversed, setReversed, zoom }) {
  const section=useRef(null), stage=useRef(null), canvas=useRef(null);
  const pins=useRef(null), notes=useRef(null), draw=useRef(null);
  const progress=useRef(0), manual=useRef(createBoardOrbit());
  const [step,setStep]=useState(0);
  const [focus,setFocus]=useState(0);
  const [back,setBack]=useState(false), [plan,setPlan]=useState(false);
  const [visible,setVisible]=useState(true);
  const [fallback,setFallback]=useState(false);
  const copper=step===3, tracks=copper && visible;
  const circuit=circuits[focus];
  const output=readThermometer(voltage,reversed);
  const indicator=output.cold===null || output.hot===null ? "Seuil exact" : lamps.filter(led=>output[led.key]).map(led=>led.name).join(" + ");
  const settings=useRef(null);

  function seek(p) {
    const next=clamp(p);
    if(next===progress.current) return;
    progress.current=next;
    setStep(chapter(next));
    draw.current?.();
  }
  function jump(index) {
    const box=stage.current, root=section.current, style=getComputedStyle(box);
    const at=stages[index].at;
    if(index===3) setVisible(true);
    reset();
    seek(at);
    if(style.position==="sticky") {
      window.scrollBy({top:root.getBoundingClientRect().top-parseFloat(style.top)+(root.offsetHeight-box.offsetHeight)*at,behavior:"instant"});
    }
  }
  function reset() {
    manual.current.reset();
    setPlan(false); setBack(false);
    draw.current?.();
  }
  function turn(dx,dy) {
    setPlan(false);
    manual.current.turn(dx,dy);
    draw.current?.();
  }
  useEffect(()=>{
    setPlan(false);
    setBack(false);
  },[step]);
  useEffect(()=>{
    settings.current={back,plan,output:readThermometer(voltage,reversed), group:tracks?focus+1:0};
    draw.current?.();
  },[back,plan,voltage,reversed,tracks,focus,step]);

  useEffect(()=>{
    const root=section.current, box=stage.current, node=canvas.current;
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame=0, loading=false, active=false, disposed=false, renderer, last, p=0, flip=0, flat=0;
    function request() {
      if(!frame && active && !disposed && !document.hidden) frame=requestAnimationFrame(render);
    }
    function render(time) {
      frame=0;
      if(!active || disposed) return;
      const style=getComputedStyle(box);
      const travel=root.offsetHeight-box.offsetHeight;
      if(style.position==="sticky" && travel>0) {
        const target=clamp((parseFloat(style.top)-root.getBoundingClientRect().top)/travel);
        if(manual.current.follow(target,time,reduced.matches)) request();
        seek(manual.current.position);
      }
      if(!renderer) return;
      const width=node.clientWidth, height=node.clientHeight;
      if(!width || !height) return;
      const {yaw,pitch}=manual.current.offset;
      const {group,output,back,plan}=settings.current;
      const blend=!last || reduced.matches ? 1 : 1-Math.exp(-Math.min(time-last,48)/65);
      const approach=(v,t)=>Math.abs(t-v)<.0008?t:v+(t-v)*blend;
      p=approach(p,progress.current); flip=approach(flip,+back); flat=approach(flat,+plan);
      last=time;
      if (manual.current.alignBoard(back,plan,time,reduced.matches)) request();
      const angles=poseAt(p,yaw,pitch,flip,flat);
      const view=camera(pcb,angles,width,height,manual.current);
      renderer.draw(view,angles,group,output,width,height);
      if(pins.current) {
        pins.current.style.visibility="visible";
        circuits.forEach(({point},i)=>{
          const [x,y,z]=point;
          const [u,v]=view.project([x,y,view.ct<0?-1.6:z]);
          const pin=pins.current.children[i];
          pin.hidden=u<0 || u>width || v<0 || v>height;
          pin.style.left=u+"px";
          pin.style.top=v+"px";
        });
      }
      if(notes.current) {
        notes.current.style.opacity=angles.lift>.91 && view.ct>0 ? "1":"0";
        labels.forEach(([,x,y,z],i)=>{
          const [u,v]=view.project([x,y,z]);
          const [path,dot,text]=notes.current.children[i].children;
          const a=[.15,.64,.85][i]*width, b=i===1?height-15:16;
          path.setAttribute("d","M"+u+" "+v+" L"+a+" "+(b+(i===1?-12:12)));
          dot.setAttribute("cx",u); dot.setAttribute("cy",v);
          text.setAttribute("x",a); text.setAttribute("y",b);
        });
      }
      if(p!==progress.current || flip!==+back || flat!==+plan) request();
    }
    function fail(){
      if(disposed) return;
      renderer?.dispose();
      renderer=null;
      setFallback(true);
    }
    const observer=new IntersectionObserver(async ([entry])=>{
      active=entry.isIntersecting;
      if(!active) { last=0; return; }
      request();
      if(loading) return;
      loading=true;
      try {
        const { makeRenderer }=await import("./render.js");
        if(disposed) return;
        renderer=await makeRenderer(node);
        if(disposed) return renderer.dispose();
        request();
      } catch { fail(); }
    },{rootMargin:"350px 0px"});
    const resize=new ResizeObserver(request);
    resize.observe(box); resize.observe(node); observer.observe(root);
    draw.current=request;
    window.addEventListener("scroll",request,{passive:true});
    document.addEventListener("visibilitychange",request);
    node.addEventListener("webglcontextlost",fail);
    return ()=>{
      disposed=true; draw.current=null;
      cancelAnimationFrame(frame);
      observer.disconnect(); resize.disconnect();
      window.removeEventListener("scroll",request);
      document.removeEventListener("visibilitychange",request);
      node.removeEventListener("webglcontextlost",fail);
      renderer?.dispose();
    };
  },[]);

  const pick=i=>{setFocus(i);setVisible(true);};
  return (
    <section className="tdb-story ink-sheet" id="exploration" ref={section} aria-labelledby="tdb-board-title" tabIndex={-1}>
      <div className="tdb-stage" ref={stage}>
        <div className="site-wrap tdb-stage-grid" id="carte">
          <div className="tdb-stage-title">
            <p className="tdb-label">03 / EQ21 · Plan 100 × 60 mm</p>
            <h2 id="tdb-board-title">{copper ? "Sous le cuivre" : captions[step][0]}<span>.</span></h2>
          </div>
          <div className="tdb-view" data-orbit-frame="">
            {fallback ? <figure><img src="/tdb/eq21/eq21.png" alt="Carte EQ21 assemblée"/>
              <figcaption>Photo du prototype · Vue 3D indisponible</figcaption></figure> : <>
              <div className="tdb-surface">
                <Orbit label="Orientation de la carte EQ21" onTurn={turn} onReset={reset}
                  controller={manual} free={copper} redraw={() => draw.current?.()}>
                  <canvas ref={canvas} role="img" aria-label={"Thermomètre en 3D · "+indicator+". Faites glisser la carte pour la tourner."}/>
                </Orbit>
                {step===2 && <svg ref={notes} className="tdb-annotations" aria-hidden="true">
                  {labels.map(([label])=><g key={label}><path/><circle r="3"/><text textAnchor="middle" dominantBaseline="middle">{label}</text></g>)}
                </svg>}
                {tracks && <div ref={pins} className="tdb-pins">
                  {circuits.map(({name},i)=><button key={name} onClick={()=>pick(i)} aria-pressed={i===focus} aria-label={"Isoler · "+name}>{i+1}</button>)}
                </div>}
              </div>
              <div className="tdb-view-tools">
                <div role="group" aria-label="Vue du circuit">
                  <button aria-pressed={!back} onClick={()=>setBack(false)}>Dessus</button>
                  <button aria-pressed={back} onClick={()=>setBack(true)}>Dessous</button>
                  <button aria-pressed={plan} onClick={()=>setPlan(!plan)}>Plan</button>
                </div>
                <button aria-pressed={tracks} onClick={()=>copper?setVisible(!visible):jump(3)}>Pistes</button>
              </div>
              <p className="tdb-legend">{tracks ? "Plein · Face visible / Pointillés · Autre face" : "Glisser pour pivoter"}</p>
            </>}
          </div>
          <div className="tdb-stage-copy">
            {copper ? <>
              <div className="tdb-tabs" role="group" aria-label="Fonctions de la carte">
                {circuits.map(({name},i)=><button key={name} aria-pressed={focus===i} onClick={()=>pick(i)}>{name}</button>)}
              </div>
              <div className="tdb-signal" aria-live="polite">
                <p className="tdb-label">{circuit.ref}</p>
                <h3>{circuit.title}</h3>
                <p>{circuit.text}</p>
              </div>
            </> : <p className="tdb-lead">{captions[step][1]}</p>}
            <Control label="Température" min={320} max={430} value={voltage} onChange={setVoltage} display={formatTemp(voltage)}/>
            <div className="tdb-board-note">
              <span>{voltage} mV · {indicator}</span>
              {reversed ? <button onClick={()=>setReversed(false)}>Corriger U1:B</button> :
                <button onClick={zoom("prototype")} aria-haspopup="dialog">Photo réelle ＋</button>}
            </div>
          </div>
          <div className="tdb-tabs tdb-chapters" role="group" aria-label="Étapes de la vue 3D">
            {stages.map(({label},i)=><button key={label} aria-pressed={step===i} onClick={()=>jump(i)}>{label}</button>)}
          </div>
        </div>
      </div>
    </section>
  );
}
