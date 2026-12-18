/**
 * Mobile browsers block audio until a user gesture.
 * We "prime" one shared Audio element on the first touch/click,
 * then reuse that same element for welcome + form voices.
 */
let shared: HTMLAudioElement | null = null;
let primed = false;

export function primeVoice() {
  if (primed || typeof window === "undefined") return;
  primed = true;
  try {
    shared = new Audio();
    shared.volume = 1;
    // tiny silent wav to unlock playback on iOS/Android
    shared.src =
      "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
    void shared.play().catch(() => undefined);
  } catch {
    /* ignore */
  }
}

export function playVoice(src: string) {
  try {
    if (!shared) shared = new Audio();
    shared.src = src;
    shared.volume = 1;
    shared.currentTime = 0;
    void shared.play().catch(() => {
      // fallback: fresh element
      const a = new Audio(src);
      a.volume = 1;
      void a.play().catch(() => undefined);
    });
  } catch {
    /* ignore */
  }
}

export function installVoiceUnlock() {
  if (typeof window === "undefined") return () => undefined;
  const handler = () => primeVoice();
  window.addEventListener("touchstart", handler, { passive: true });
  window.addEventListener("pointerdown", handler);
  window.addEventListener("click", handler);
  window.addEventListener("wheel", handler, { passive: true });
  return () => {
    window.removeEventListener("touchstart", handler);
    window.removeEventListener("pointerdown", handler);
    window.removeEventListener("click", handler);
    window.removeEventListener("wheel", handler);
  };
}
