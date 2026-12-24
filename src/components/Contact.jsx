import { useEffect, useRef, useState } from "react";
import { Arrow } from "./Icons.jsx";
import "./profile-sections.css";

const CONTACT_EMAIL = "loann.gerbore@etu.u-bordeaux.fr";
const LINKEDIN_URL = "https://www.linkedin.com/in/loann-gerbore/?skipRedirect=true";

function EmailLink() {
  const link = useRef(null);
  const timer = useRef(null);
  const [notice, setNotice] = useState("");
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setNotice("Adresse copiée");
    } catch {
      if (!link.current) return;
      window.getSelection()?.selectAllChildren(link.current);
      setNotice("Adresse sélectionnée, à copier manuellement");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setNotice(""), 2400);
  }

  return (
    <div className="contact-email">
      <a href={`mailto:${CONTACT_EMAIL}`}>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="2" y="5" width="20" height="14" rx="2.5" />
            <path d="m3 7 9 6 9-6" />
          </svg>
          <span ref={link}>{CONTACT_EMAIL}</span>
          <Arrow direction="diagonal" size={20} />
        </a>
      <button type="button" onClick={copyEmail} aria-label="Copier l’adresse e-mail" title="Copier l’adresse e-mail">
        <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="8" y="8" width="13" height="13" rx="2" />
          <path d="M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2" />
        </svg>
      </button>
      <span className="copy-notice" role="status">{notice}</span>
    </div>
  );
}

export default function Contact() {
  const handleSubmit = (event) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const name = formData.get("name").trim();
    const message = formData.get("message").trim();
    const subject = `Prise de contact depuis le portfolio - ${name}`;

    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(message)}`;
  };

  return (
    <section id="contact" className="profile-section profile-contact" aria-labelledby="contact-title">
      <div className="site-wrap profile-contact-grid">
        <header className="profile-heading">
          <p className="profile-kicker">Contact</p>
          <h2 id="contact-title">Échanger autour d’un projet</h2>
          <p className="profile-introduction">
            Pour une alternance, un stage, une opportunité ou simplement discuter
            d’un sujet technique.
          </p>
          <div className="profile-contact-links">
            <EmailLink />
            <a href={LINKEDIN_URL} target="_blank" rel="noreferrer">
              <img src="/logos/linkedin.svg" alt="" width="19" height="19" loading="lazy" />
              LinkedIn <Arrow direction="diagonal" size={20} />
            </a>
          </div>
        </header>

        <form className="profile-contact-form" onSubmit={handleSubmit} aria-describedby="contact-mail-note">
          <label htmlFor="contact-name">Nom</label>
          <input id="contact-name" name="name" type="text" autoComplete="name" placeholder="Votre nom" required />
          <label htmlFor="contact-message">Message</label>
          <textarea id="contact-message" name="message" placeholder="Votre message" rows="4" required />
          <button type="submit" className="profile-action">
            Préparer l’e-mail <Arrow direction="diagonal" size={20} />
          </button>
          <p id="contact-mail-note">Le message s’ouvre dans votre application de messagerie.</p>
        </form>
      </div>
    </section>
  );
}
