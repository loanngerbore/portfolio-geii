import { useEffect, useRef } from "react";
import "./media-dialog.css";

export default function useMediaDialog() {
  const dialog = useRef(null);

  useEffect(() => {
    const modal = dialog.current;
    let timer;
    function reveal() {
      modal.removeAttribute("data-idle");
      clearTimeout(timer);
      timer = setTimeout(() => modal.setAttribute("data-idle", ""), 2000);
    }
    const activity = ["focusin", "pointermove", "pointerdown", "keydown", "wheel"];
    activity.forEach(name => modal.addEventListener(name, reveal));
    if (modal.open) reveal();
    return () => {
      clearTimeout(timer);
      activity.forEach(name => modal.removeEventListener(name, reveal));
    };
  }, []);

  return dialog;
}
