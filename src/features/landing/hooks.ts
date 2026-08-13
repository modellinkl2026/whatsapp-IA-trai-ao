import { useEffect, useRef, useState } from "react";

/** Typewriter effect that reveals `text` one character at a time. */
export function useTypewriter(text: string, speed = 45, startDelay = 200) {
  const [out, setOut] = useState("");
  useEffect(() => {
    setOut("");
    let i = 0;
    let timer: ReturnType<typeof setTimeout>;
    const start = setTimeout(function tick() {
      setOut(text.slice(0, i));
      if (i <= text.length) {
        i++;
        timer = setTimeout(tick, speed);
      }
    }, startDelay);
    return () => {
      clearTimeout(start);
      clearTimeout(timer);
    };
  }, [text, speed, startDelay]);
  return out;
}

/**
 * Scroll-triggered reveal — returns a ref and a boolean `visible`.
 * When the element enters the viewport, `visible` becomes true and stays true.
 */
export function useScrollReveal<T extends HTMLElement = HTMLDivElement>(
  options: IntersectionObserverInit = { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
) {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (visible) return; // already revealed — skip observer
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        setVisible(true);
        io.disconnect();
      }
    }, options);
    io.observe(el);
    return () => io.disconnect();
  }, [visible, options.threshold, options.rootMargin]);

  return { ref, visible };
}
