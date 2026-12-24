import { useRef, useState } from "react";
import { football, photography } from "../data/passions.js";
import { Arrow } from "./Icons.jsx";
import ImageLightbox from "./ImageLightbox.jsx";
import VideoPlayer from "./VideoPlayer.jsx";
import "./passions.css";

const photos = [...photography, ...football];
const flight = "/passions/survol.mp4";

function PhotoButton({ photo, onOpen, sizes = "(max-width: 980px) 48vw, 23vw" }) {
  return (
    <button type="button" className="album-photo" onClick={onOpen}
      aria-label={`Agrandir · ${photo.alt}`} aria-haspopup="dialog">
      <img src={photo.preview} srcSet={`${photo.preview} 640w, ${photo.large} 1080w`}
        sizes={`auto, ${sizes}`}
        alt={photo.alt} loading="lazy" decoding="async" />
    </button>
  );
}

function Album({ images, title, pair = false, onOpen, children }) {
  const track = useRef(null);
  const [page, setPage] = useState(0);
  const [browsing, setBrowsing] = useState(false);
  const count = pair ? 2 : 1;
  const pages = Math.ceil(images.length / count);

  // Conserver les emplacements pour le balayage natif, sans télécharger tout
  // l’album avant la première interaction.
  function needsPhotos(index) {
    return index === page || (browsing && Math.abs(index - page) === 1);
  }

  function turn(delta) {
    const strip = track.current;
    const target = (page + delta + pages) % pages;
    strip.scrollTo({
      left: strip.clientWidth * target,
      behavior: Math.abs(target - page) > 1 ? "instant" : "auto",
    });
  }

  return (
    <article className={pair ? "album album-pair" : "album"} aria-label={title}>
      <div className="album-frame"
        onPointerEnter={() => setBrowsing(true)}
        onFocusCapture={() => setBrowsing(true)}
        onKeyDown={event => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          const forward = event.key === "ArrowRight";
          const buttons = event.currentTarget.querySelectorAll(".album-controls button");
          buttons[forward ? 1 : 0].focus({ preventScroll: true });
          turn(forward ? 1 : -1);
        }}>
        <div className="album-track" ref={track}
          onScroll={event => {
            setBrowsing(true);
            const strip = event.currentTarget;
            const current = Math.round(strip.scrollLeft / strip.clientWidth);
            setPage(Math.max(0, Math.min(current, pages - 1)));
          }}>
          {Array.from({ length: pages }, (_, index) => (
            <div className="album-spread" key={index} inert={page !== index}>
              {needsPhotos(index) && images.slice(index * count, (index + 1) * count).map(photo => (
                <PhotoButton key={photo.src} photo={photo} onOpen={() => onOpen(photo, images)} />
              ))}
            </div>
          ))}
        </div>
        <div className="album-toolbar">
          <span className="album-counter" aria-live="polite" aria-atomic="true">
            {pair ? `${2 * page + 1}–${Math.min(2 * page + 2, images.length)}` : page + 1} / {images.length}
          </span>
          <div className="album-controls">
            <button type="button" aria-label={`${title} · Précédent`} onClick={() => turn(-1)}>
              <Arrow />
            </button>
            <button type="button" aria-label={`${title} · Suivant`} onClick={() => turn(1)}>
              <Arrow />
            </button>
          </div>
        </div>
      </div>
      <h3>{title}</h3>
      <p className="passions-description">{children}</p>
    </article>
  );
}

function Flight() {
  return (
    <article className="flight">
      <VideoPlayer className="album-frame flight-poster" src={flight} previewSrc="/passions/survol-apercu.mp4" restart
        caption="Aéroport de Corfou, Grèce"
        title="Un avion survole le ponton, passe au-dessus de moi et s’éloigne au ras de l’eau."
        label="Lire la vidéo 4K de l’avion en approche, 16 secondes">
        <img src="/passions/survol.jpg" alt="Un avion passe juste au-dessus de moi" loading="lazy" decoding="async" />
        <span className="album-toolbar">
          <span className="flight-play" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
              <path d="M5 3.8a1 1 0 0 1 1.5-.86l10 6.2a1 1 0 0 1 0 1.72l-10 6.2A1 1 0 0 1 5 16.2Z" />
            </svg>
          </span>
          <span className="album-counter">4K · 0:16</span>
        </span>
      </VideoPlayer>
      <h3>Aéronautique</h3>
      <p className="passions-description">
        J’ai filmé cet avion en approche. À bord, les capteurs et les commandes de vol
        font le lien avec ce que j’étudie en GEII.
      </p>
    </article>
  );
}

export default function Passions() {
  const overview = useRef(null);
  const [showAll, setShowAll] = useState(false);
  const [selection, setSelection] = useState(null);

  function open(photo, images) {
    setSelection({ image: photo, images });
  }

  return (
    <section id="passions" className="passions" aria-labelledby="interests-title">
      <header className="passions-heading">
        <div>
          <p className="section-kicker">En dehors des cours</p>
          <h2 id="interests-title">Mes passions</h2>
        </div>
        <button type="button" className="album-index" aria-haspopup="dialog" onClick={() => {
          setShowAll(true);
          overview.current.showModal();
        }}>
          <svg width="17" height="17" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
            <path d="M1 1h5.5v5.5H1zM9.5 1H15v5.5H9.5zM1 9.5h5.5V15H1zM9.5 9.5H15V15H9.5z" />
          </svg>
          Voir mes {photos.length} photos
        </button>
      </header>

      <div className="passions-grid">
        <Album images={photography} title="Photographie et voyages" pair onOpen={open}>
          De l’Islande à la Croatie, j’aime rapporter de mes voyages des photos de paysages
          et de scènes de rue. En concert, je photographie les artistes depuis le public.
          Je guette le moment où un seul projecteur découpe une silhouette.
        </Album>
        <Album images={football} title="Football" onOpen={open}>
          Avec mes amis, je suis les championnats européens. Au stade, c’est pour les
          Girondins de Bordeaux que je donne de la voix.
        </Album>
        <Flight />
      </div>

      <dialog ref={overview} className="album-dialog album-overview" aria-labelledby="album-title"
        onClose={() => setShowAll(false)}
        onClick={event => { if (event.target === overview.current) overview.current.close(); }}>
        <header className="site-wrap">
          <h4 id="album-title">Mes photos<sup aria-hidden="true">{photos.length}</sup></h4>
          <button type="button" aria-label="Fermer la galerie" onClick={() => overview.current.close()}>
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
              <path d="M5 5l14 14M19 5 5 19" />
            </svg>
          </button>
        </header>
        {showAll && (
          <div className="album-sheet site-wrap">
            {photos.map((photo, i) => {
              const wide = i >= photography.length;
              return (
                <figure key={photo.src} className={wide ? "album-wide" : undefined}>
                  <PhotoButton photo={photo} onOpen={() => open(photo, photos)}
                    sizes={wide ? "(max-width: 620px) 92vw, 45vw" : "(max-width: 620px) 92vw, (max-width: 980px) 45vw, 31vw"} />
                  <figcaption>
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    {photo.caption}
                  </figcaption>
                </figure>
              );
            })}
          </div>
        )}
      </dialog>
      {selection && <ImageLightbox showCaption {...selection} onClose={() => setSelection(null)} />}
    </section>
  );
}
