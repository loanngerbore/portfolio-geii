import { useState } from "react";
import { hex, presets } from "./commands.js";

// Relative time divisions, without the carrier. NEC sends the least
// significant bit first, followed by the complemented byte (DDV pp. 38, 51).
function Trace({ bytes, selected }) {
  let x=0;
  const paths=bytes.map(byte=>{
    let d="M"+x+" 47";
    for (let bit=0;bit<8;bit++) {
      const rest=(byte>>bit)&1 ? 18 : 6;
      d+="V9h6V47h"+rest;
      x+=6+rest;
    }
    return d;
  });
  return (
    <svg viewBox="0 0 576 58" role="img" aria-label="Enveloppe schématique des 32 bits en ordre d’émission">
      {paths.map((d,i)=><path key={i} d={d} fill="none" stroke="currentColor"
        strokeWidth="2" vectorEffect="non-scaling-stroke" className={selected===i?"is-selected":""}/>)}
    </svg>
  );
}

export default function FrameReader({ link,change,onZoom }) {
  const [selected,select]=useState(0);
  const { address,data }=link.frame;
  const bytes=[address,address^255,data,data^255];
  const info=[
    ["Adresse", "Les sept bits de l’équipe donnent 0x21. Un appui sur le klaxon porte l’adresse à 0xA1."],
    ["Inverse", "Chaque bit de l’adresse est inversé. Le récepteur peut ainsi repérer une incohérence entre les deux octets."],
    ["Donnée", "La puissance occupe les trois bits de poids fort, la direction les cinq autres. Les bits de direction partent les premiers."],
    ["Inverse", "Le complément de la donnée termine le message. Un 1 laisse une pause plus longue entre deux impulsions."],
  ];
  return (
    <section className="kah-block site-wrap kah-split" aria-labelledby="trame-title" id="preuve-traitement-embarque">
      <div>
        <p className="kah-label">Transmission / Protocole NEC</p>
        <h2 id="trame-title">Du volant<br/>à l’hélice<span>.</span></h2>
        <p className="kah-copy">Rejouez les cinq consignes du test de réception. Chaque choix règle la télécommande, met à jour le kart et compose les quatre octets de la trame.</p>
        <div className="kah-tabs kah-presets" role="group" aria-label="Cas du dossier de vérification">
          {presets.map(([label,power,steering,horn])=>
            <button type="button" key={label} aria-pressed={!link.hold && power===link.power && steering===link.steering && horn===link.horn}
              onClick={()=>change({power,steering,horn,hold:null})}>{label}</button>)}
        </div>
        <a className="kah-text" href="#banc">Voir la réaction du kart ↑</a>
      </div>
      <div className="kah-scope ink-sheet">
        <p className="kah-label">Trame NEC simulée · 32 bits</p>
        <div className="kah-wave"><Trace bytes={bytes} selected={selected}/></div>
        <div className="kah-octets" role="group" aria-label="Explorer les octets de la trame">
          {bytes.map((v,i)=><button type="button" key={i} aria-pressed={i===selected}
            onClick={()=>select(i)} aria-label={(i%2?"Complément · ":"")+info[i-i%2][0]+" "+hex(v)}>
            <span>{info[i][0]}</span><strong>{hex(v)}</strong></button>)}
        </div>
        <p className="kah-copy" aria-live="polite">{info[selected][1]}</p>
        <div className="kah-scope-foot">
          <span>{link.hold?"Signal perdu · propulsion coupée":"Réception · "+link.output.power+"/7 · direction "+link.output.steering+"/30"}</span>
          <button type="button" onClick={onZoom} aria-haspopup="dialog">Capture réelle · 0x21 ＋</button>
        </div>
      </div>
    </section>
  );
}
