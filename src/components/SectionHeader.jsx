import Reveal from "./Reveal";

export default function SectionHeader({ eyebrow, title, children }) {
  return (
    <Reveal className="mx-auto max-w-3xl text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.26em] text-electric/80">
        {eyebrow}
      </p>
      <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
        {title}
      </h2>
      {children && (
        <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-white/[0.62]">
          {children}
        </p>
      )}
    </Reveal>
  );
}
