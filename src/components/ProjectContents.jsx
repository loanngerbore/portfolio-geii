import { useLayoutEffect, useRef, useState } from "react";
import { Arrow } from "./Icons.jsx";

export default function ProjectContents({ sections }) {
  const bar = useRef(null);
  const [compact, setCompact] = useState(false);
  const [active, setActive] = useState(-1);
  const [hovered, setHovered] = useState(null);
  const indicated = hovered ?? active;

  useLayoutEffect(() => {
    const nav = bar.current;
    const intro = nav.previousElementSibling;
    const targets = sections.map(({ id }) => document.getElementById(id));
    let frame = 0;
    let pinAt, starts, lastScroll;

    function update() {
      frame = 0;
      const y = window.scrollY;
      const pinned = y >= pinAt;
      let index = starts.findLastIndex(top => y >= top);
      // The kart overview and the first board share an anchor position.
      if (index > 0 && starts[index] === starts[index - 1] &&
          y - starts[index] < 180 && location.hash !== "#" + sections[index].id) {
        index--;
      }
      if (y >= lastScroll) index = sections.length - 1;
      setCompact(pinned);
      setActive(pinned ? Math.max(0, index) : -1);
    }

    function measure() {
      const y = window.scrollY;
      const top = parseFloat(getComputedStyle(nav).top);
      pinAt = y + intro.getBoundingClientRect().bottom - top;
      const line = top + nav.offsetHeight + Math.min(120, innerHeight * .12);
      starts = targets.map(node => node ? y + node.getBoundingClientRect().top - line : Infinity);
      lastScroll = document.documentElement.scrollHeight - innerHeight - 2;
      cancelAnimationFrame(frame);
      update();
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const observer = new ResizeObserver(measure);
    [intro, nav.parentElement, ...targets].forEach(node => node && observer.observe(node));
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("hashchange", schedule);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("hashchange", schedule);
      window.removeEventListener("resize", measure);
    };
  }, [sections]);

  useLayoutEffect(() => {
    const strip = bar.current.firstElementChild;
    const link = strip.children[active];
    if (!link || strip.scrollWidth <= strip.clientWidth) return;
    const center = link.offsetLeft + link.offsetWidth / 2;
    strip.scrollTo({ left: center - strip.clientWidth / 2 });
  }, [active, compact]);

  useLayoutEffect(() => {
    const strip = bar.current.firstElementChild;
    const link = strip.children[indicated];
    if (!link) return;

    // Use strip coordinates so the line follows horizontal scrolling too.
    function align() {
      const width = link.offsetWidth;
      const bottom = strip.clientHeight - link.offsetTop - link.offsetHeight;
      strip.style.setProperty("--line-x", `${link.offsetLeft + width * .12}px`);
      strip.style.setProperty("--line-width", width * .76);
      strip.style.setProperty("--line-bottom", `${bottom}px`);
    }
    align();
    const observer = new ResizeObserver(align);
    observer.observe(strip);
    observer.observe(link);
    return () => observer.disconnect();
  }, [indicated, compact]);

  return (
    <nav ref={bar} className="project-contents" data-compact={compact} aria-label="Sommaire du projet">
      <div className="site-wrap" data-indicating={indicated >= 0} onPointerLeave={() => setHovered(null)}>
        {sections.map(({ id, title }, index) => (
          <a
            key={id}
            href={"#" + id}
            aria-current={index === active ? "location" : undefined}
            onPointerEnter={event => {
              if (event.pointerType === "mouse") setHovered(index);
            }}
          >
            <span>{String(index + 1).padStart(2, "0")}</span>
            {title}<Arrow direction="down" size={16} />
          </a>
        ))}
      </div>
    </nav>
  );
}
