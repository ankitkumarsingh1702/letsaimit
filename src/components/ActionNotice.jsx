import { useEffect, useRef } from "react";

export default function ActionNotice({ message, onDismiss, className = "", duration = 6000 }) {
  const dismiss = useRef(onDismiss);
  dismiss.current = onDismiss;
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => dismiss.current(), duration);
    return () => window.clearTimeout(timer);
  }, [message, duration]);
  if (!message) return null;
  return <p className={`action-notice ${className}`} role="status"><span>{message}</span><button type="button" aria-label="Dismiss notification" onClick={onDismiss}>×</button></p>;
}
