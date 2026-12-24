import { useEffect, useRef, useState } from "react";
import "./kart.css";
import Orbit from "../components/Orbit.jsx";
import { createGuidedOrbit } from "../immersive/navigation.js";

const home = { yaw: -0.62, pitch: 0.31 };

export default function KartModel({ output, image }) {
  const canvas = useRef(null);
  const view = useRef({ ...home, angle: 0 });
  const manual = useRef(createGuidedOrbit(.06 - home.pitch, .94 - home.pitch));
  const refresh = useRef(null);
  const [unavailable, setUnavailable] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    Object.assign(view.current, output, { paused });
    refresh.current?.();
  }, [output, paused]);

  useEffect(() => {
    const element = canvas.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false, disposed = false, loading = false;
    let request = 0, lastTime = 0, renderer;

    function draw(time) {
      request = 0;
      if (!visible || !renderer || document.hidden) return;
      const state = view.current;
      const spinning = state.power && !motion.matches && !state.paused;
      if (spinning && lastTime) {
        // Illustrative rotation only. No RPM is inferred from the PWM command.
        state.angle += Math.min(time - lastTime, 50) * (state.power + 1) * 0.0019;
      }
      lastTime = spinning ? time : 0;
      const returning = manual.current.follow(window.scrollY, time, motion.matches);
      state.yaw = home.yaw + manual.current.offset.yaw;
      state.pitch = home.pitch + manual.current.offset.pitch;
      renderer.draw(state, manual.current.frame);
      if (spinning || returning) schedule();
    }

    function schedule() {
      if (!request && visible && renderer && !document.hidden) request = requestAnimationFrame(draw);
    }
    function followScroll() {
      const { yaw, pitch } = manual.current.offset;
      if (yaw || pitch || manual.current.frame.zoom !== 1) schedule();
      else manual.current.follow(window.scrollY, performance.now());
    }

    function fail() {
      if (disposed) return;
      visible = false;
      setUnavailable(true);
      renderer?.dispose();
      renderer = null;
    }
    const observer = new IntersectionObserver(async ([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) return;
      if (!loading) {
        loading = true;
        try {
          const { createKartRenderer } = await import("./renderKart.js");
          if (disposed) return;
          renderer = createKartRenderer(element);
          if (!renderer) fail();
        } catch {
          fail();
        }
      }
      schedule();
    });
    observer.observe(element);
    const resize = new ResizeObserver(schedule);
    resize.observe(element);
    refresh.current = schedule;
    element.addEventListener("webglcontextlost", fail);
    motion.addEventListener("change", schedule);
    window.addEventListener("scroll", followScroll, { passive: true });
    document.addEventListener("visibilitychange", schedule);
    return () => {
      disposed = true;
      observer.disconnect();
      resize.disconnect();
      element.removeEventListener("webglcontextlost", fail);
      motion.removeEventListener("change", schedule);
      document.removeEventListener("visibilitychange", schedule);
      cancelAnimationFrame(request);
      renderer?.dispose();
      window.removeEventListener("scroll", followScroll);
      refresh.current = null;
    };
  }, []);

  function turn(dx, dy) {
    manual.current.turn(dx, dy, window.scrollY);
    refresh.current?.();
  }

  function reset() {
    manual.current.reset();
    refresh.current?.();
  }

  if (unavailable) {
    return <div className="kart-photo"><img src={image} alt="Le kart sur son banc d’essai" />
      <span>Photo du prototype · Vue 3D indisponible</span></div>;
  }

  return (
    <>
      <Orbit label="Orientation du kart" onTurn={turn} onReset={reset}
        controller={manual} redraw={() => refresh.current?.()}>
        <canvas ref={canvas} role="img" aria-label="Maquette du kart à hélice. Faites-la pivoter en glissant horizontalement ou avec les flèches." />
      </Orbit>
      <button className="kart-motion" type="button" aria-label={paused ? "Reprendre l’animation" : "Suspendre l’animation"}
        onClick={() => setPaused(!paused)}>
        <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
          <path d={paused ? "M3 1L15 8L3 15Z" : "M3 2h3v12H3zm7 0h3v12h-3z"} />
        </svg>
      </button>
      <span className="kart-drag">Glisser pour pivoter</span>
    </>
  );
}
