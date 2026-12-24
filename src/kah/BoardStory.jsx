import { useEffect, useImperativeHandle, useRef, useState } from "react";
import BoardViewer from "./BoardViewer.jsx";
import { chapter, clamp, createBoardOrbit, mountStart, stages } from "./view.js";
import { Control } from "../bench/Controls.jsx";

function SignalControl({ circuit, link, change }) {
  const { control }=circuit;
  const value=circuit.value(link);
  if (control==="power" || control==="steering") {
    return <>
      <Control label={control==="power"?"Puissance":"Direction"} display={value}
      max={control==="power"?7:30} value={link[control]} onChange={v => change({[control]:v})}/>
      {link.hold && <button className="kah-text" type="button" onClick={()=>change("toggle")}>Rétablir la liaison ↗</button>}
    </>;
  }
  return <div className="kah-readout">
    <strong>{value}</strong>
    {control==="link" && <button className="kah-text" type="button" onClick={()=>change("toggle")}>
      {link.hold?"Rétablir":"Couper"} la liaison
    </button>}
    {control==="horn" && <button type="button" className="kah-text" aria-pressed={link.horn} onClick={()=>change({horn:!link.horn})}>
      {link.horn?"Relâcher":"Appuyer"}
    </button>}
  </div>;
}

// Follow one command through the two different PCB layouts.
const toReceiver = [[2,"Moteur"],[3,"Direction"],[4,"Klaxon"],[1,"Décodage"],[0,"Réception"]];
const toTransmitter = [[4,"Infrarouge"],[3,"Codage"],[0,"Puissance"],[1,"Direction"],[2,"Klaxon"]];

export default function BoardStory({ ref, board, link, change, onZoom, other }) {
  const tx=board.id==="emetteur";
  const first=tx ? 0 : mountStart;
  const section=useRef(null);
  const progress=useRef(first);
  const manual=useRef(createBoardOrbit());
  const refresh=useRef(null);
  const [step,setStep]=useState(chapter(first));
  const [focus,setFocus]=useState(0);
  const [tracks,setTracks]=useState(true);
  const circuit=board.circuits[focus];
  const copper=step===3;
  const [partner, nextLabel]=(tx ? toReceiver : toTransmitter)[focus];

  useImperativeHandle(ref,()=>({
    follow(index) {
      pick(index);
      jump(3);
      if (getComputedStyle(section.current.firstElementChild).position!=="sticky") {
        section.current.scrollIntoView({ behavior:"instant" });
      }
      section.current.focus({ preventScroll:true });
    },
  }));

  function update(p) {
    const next=clamp(p,first,1);
    if (progress.current===next) return;
    progress.current=next;
    setStep(chapter(next));
    refresh.current?.request();
  }
  useEffect(()=>{
    const root=section.current, stage=root.firstElementChild;
    let frame=0;
    function read(time) {
      frame=0;
      const style=getComputedStyle(stage);
      if (style.position!=="sticky") return;
      const travel=root.offsetHeight-stage.offsetHeight;
      if (travel<=0) return;
      const target=first+(1-first)*(parseFloat(style.top)-root.getBoundingClientRect().top)/travel;
      if (manual.current.follow(clamp(target,first,1),time)) {
        queue();
        refresh.current?.request();
      }
      update(manual.current.position);
    }
    function queue() {
      if (!frame) frame=requestAnimationFrame(read);
    }
    const resize=new ResizeObserver(queue);
    resize.observe(stage);
    resize.observe(root);
    window.addEventListener("scroll",queue,{passive:true});
    window.addEventListener("resize",queue);
    read(performance.now());
    return ()=>{
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll",queue);
      window.removeEventListener("resize",queue);
    };
  },[first]);

  function jump(index) {
    const root=section.current, stage=root.firstElementChild;
    const style=getComputedStyle(stage), at=index<0?first:stages[index].at;
    const pinned=style.position==="sticky";
    if (index===3) setTracks(true);
    refresh.current?.reset();
    // Without a scroll timeline the rotation button still gives a half turn.
    update(at);
    if (pinned) {
      window.scrollBy({top:root.getBoundingClientRect().top-parseFloat(style.top)
        +(root.offsetHeight-stage.offsetHeight)*(at-first)/(1-first),behavior:"instant"});
    }
  }
  function pick(index) {
    setFocus(index);
    setTracks(true);
  }

  return (
    <section ref={section} tabIndex={-1} className="kah-story ink-sheet" id={board.id} aria-labelledby={board.id+"-title"}>
      <div className="kah-stage" data-chapter={step}>
        <div className="site-wrap kah-stage-grid">
          <div className="kah-stage-title">
            <p className="kah-label">{board.number} / {tx?"Télécommande":"Carte embarquée"} · {board.width} × {board.height} mm</p>
            <h2 id={board.id+"-title"}>{tx?"L’émetteur":"Le récepteur"}<span>.</span></h2>
          </div>
          <BoardViewer board={board} command={link} progress={progress} refresh={refresh} manual={manual}
            step={step} focus={focus} pick={pick} showTracks={copper && tracks}
            toggleTracks={()=>copper?setTracks(!tracks):jump(3)}/>
          <div className="kah-story-copy">
            {copper ? <>
              <div className="kah-tabs" role="group" aria-label={"Fonctions · "+board.name}>
                {board.circuits.map(({label},i)=><button type="button" key={label} aria-pressed={i===focus}
                  onClick={()=>pick(i)}><span>0{i+1}</span> {label}</button>)}
              </div>
              <div className="kah-signal" key={circuit.label} aria-live="polite">
                <p className="kah-label">{circuit.ref}</p>
                <h3>{circuit.title}</h3>
                <p>{circuit.text}</p>
              </div>
              <SignalControl circuit={circuit} link={link} change={change}/>
            </> : <>
              <p className="kah-lead" key={step}>{step===-1 ?
                "Entre le dossier du siège et l’hélice, le récepteur tient sur quatre fixations. Isolez la carte pour examiner ses deux faces." : step===2 ? board.layers : step===1 ?
                (tx ? "Deux diodes bleues dépassent de la tranche avant. Le bouton du klaxon se cache sous la carte, à portée de l’index."
                  : "Le capteur infrarouge arrive côté siège. À l’opposé, près de l’hélice, deux connecteurs pilotent la propulsion et les roues.") : board.intro}</p>
              <div className="kah-story-links">
                <button className="case-action" type="button" onClick={()=>jump(step===-1?0:3)}>{step===-1?"Isoler la carte":"Sous le cuivre"} <span aria-hidden="true">↓</span></button>
                <button className="kah-text" type="button" onClick={onZoom} aria-haspopup="dialog">Voir la carte réelle ＋</button>
              </div>
              <p className="kah-caption">Reconstitution 3D d’après les typons et les plans de fabrication. Volumes estimés d’après photos.</p>
            </>}
          </div>
          <nav className="kah-timeline" aria-label={"Étapes 3D · "+board.name}>
            {!tx && <button type="button" aria-current={step===-1?"step":undefined} onClick={()=>jump(-1)}>Kart</button>}
            {stages.map(({label},i)=><button type="button" key={label} aria-current={step===i?"step":undefined}
              onClick={()=>jump(i)}><span>0{i+1}</span> {!tx && !i ? "Carte" : label}</button>)}
          </nav>
          <div className="kah-skip">
            {copper ? <button type="button" className="kah-follow" onClick={()=>other.current.follow(partner)}>
              {tx?"Récepteur":"Émetteur"} · {nextLabel} {tx?"↓":"↑"}
            </button> : <a href={tx?"#recepteur":"#emetteur"}>{tx?"Le récepteur ↓":"L’émetteur ↑"}</a>}
            <a href="#visuels">Schémas ↓</a>
          </div>
        </div>
      </div>
    </section>
  );
}
