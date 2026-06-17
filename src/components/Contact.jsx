import Reveal from "./Reveal";
import SectionHeader from "./SectionHeader";

const CONTACT_EMAIL = "loann.gerbore@etu.u-bordeaux.fr";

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
    <section id="contact" className="section-shell pb-12">
      <SectionHeader eyebrow="Contact" title="Échanger autour d'un projet">
        Pour une alternance, un stage, une opportunité ou simplement discuter
        d'un sujet technique.
      </SectionHeader>

      <Reveal className="mx-auto mt-14 max-w-3xl px-5 sm:px-8">
        <div className="rounded-lg border border-white/10 bg-white/[0.05] p-6 shadow-premium backdrop-blur-xl sm:p-8">
          <form className="grid gap-4" onSubmit={handleSubmit}>
            <label className="space-y-2">
              <span className="text-sm text-white/60">Nom</span>
              <input
                className="input-field"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Votre nom"
                required
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm text-white/60">Message</span>
              <textarea
                className="input-field min-h-36 resize-none"
                name="message"
                placeholder="Votre message"
                required
              />
            </label>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="submit"
                className="rounded-full bg-electric px-6 py-3 text-center text-sm font-semibold text-ink transition hover:-translate-y-1 hover:bg-white"
              >
                Envoyer un email
              </button>
              <p className="text-sm text-white/[0.45]">
                Disponible pour stage, alternance et projets techniques.
              </p>
            </div>
          </form>
        </div>
      </Reveal>
    </section>
  );
}
