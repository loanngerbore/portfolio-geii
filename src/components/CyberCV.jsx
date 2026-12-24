import VideoPlayer from "./VideoPlayer.jsx";
import "./cybercv.css";

const videoUrl = import.meta.env.VITE_CYBERCV_URL || "/v2/cybercv/CyberCV_Loann_Gerbore.mp4";
const posterUrl = "/v2/cybercv/player-poster.jpg";

export default function CyberCV() {
  return (
    <section className="personal-cybercv" id="cybercv" aria-label="Mon CyberCV">
      <VideoPlayer className="cybercv-launch" src={videoUrl} poster={posterUrl}
        title="CyberCV de Loann Gerbore" label="Nouveau · Regarder mon CyberCV en plein écran">
        <span className="cybercv-poster">
          <img src={posterUrl} alt="" width="1280" height="720" loading="lazy" decoding="async" />
          <span className="hero-video-badge">Nouveau</span>
          <span className="cybercv-play" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="24" height="24">
              <path d="M8 4.5v15L20 12z" fill="currentColor" />
            </svg>
          </span>
        </span>
        <span className="cybercv-caption">
          <span className="cybercv-caption-title"><strong>Mon CyberCV</strong> <span>2 min 08 s</span></span>
          <span className="cybercv-expand">
            Plein écran
            <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none">
              <path d="M6 3H3v3m7-3h3v3m0 4v3h-3m-4 0H3v-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </span>
        </span>
      </VideoPlayer>
    </section>
  );
}
