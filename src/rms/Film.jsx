import { useRef, useState } from "react";

const clips = ["Extrait 1", "Extrait 2", "Extrait 3"];

export function Footage({ title, poster, src, hasAudio = false }) {
  const [slow, setSlow] = useState(false);
  const video = useRef(null);
  return (
    <figure className="rms-footage">
      <video ref={video} key={src} controls muted playsInline preload="none" aria-label={hasAudio ? title : title + " · vidéo sans son"}
        poster={poster} src={src}
        onLoadedMetadata={e => { e.currentTarget.playbackRate = slow ? .5 : 1; }}
        onRateChange={e => setSlow(e.currentTarget.playbackRate === .5)}/>
      <figcaption>
        <span>{title}{!hasAudio && " / Sans son"}</span>
        <button className="rms-toggle" aria-pressed={slow} onClick={() => {
          video.current.playbackRate = slow ? 1 : .5;
          setSlow(!slow);
        }}>Ralenti ×0,5</button>
      </figcaption>
    </figure>
  );
}

export default function Film() {
  const [index, setIndex] = useState(0);
  const title = clips[index];
  const base = "/rms/tournoi-" + (index + 1);

  return (
    <section id="combat" className="rms-block rms-film site-wrap" tabIndex={-1} aria-labelledby="film-title">
      <div>
        <p className="rms-label">06 / Tournoi de fin de projet · EQ32</p>
        <h2 id="film-title">Vainqueurs du tournoi<span>.</span></h2>
        <p className="rms-copy">Pour clôturer le projet, chaque équipe a présenté son robot dans sa version finale. Avec l’équipe 32, nous avons remporté le tournoi.</p>
        <div className="rms-choices" role="group" aria-label="Choisir un extrait du tournoi">
          {clips.map((name,i) =>
            <button key={name} onClick={() => setIndex(i)} aria-pressed={i === index}>{name}</button>)}
        </div>
      </div>
      <Footage key={base} hasAudio title={title} poster={base + ".jpg"} src={base + ".mp4"} />
    </section>
  );
}
