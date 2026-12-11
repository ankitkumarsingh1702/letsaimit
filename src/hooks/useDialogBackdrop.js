import { useRef } from "react";

function outside(event) {
  if (event.target !== event.currentTarget) return false;
  const bounds = event.currentTarget.getBoundingClientRect();
  return event.clientX < bounds.left || event.clientX > bounds.right
    || event.clientY < bounds.top || event.clientY > bounds.bottom;
}

/** A drag starting inside a dialog must never become a backdrop dismissal. */
export default function useDialogBackdrop(onClose) {
  const startedOutside = useRef(false);
  return {
    onPointerDown(event) { startedOutside.current = outside(event); },
    onClick(event) {
      const dismiss = startedOutside.current && outside(event);
      startedOutside.current = false;
      if (dismiss) onClose();
    },
  };
}
