import { useEffect, useState } from 'react';

/* A looping clock (ms, 0 → end) for motion mock-ups. Runs only while `ref`'s
   element is on screen; with reduced motion it stays on the last frame. */
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useLoopClock(end, ref, threshold = 0.3) {
  const reduce = prefersReducedMotion();
  const [clock, setClock] = useState(reduce ? end - 1 : 0);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold]);

  useEffect(() => {
    if (reduce || !inView) return undefined;
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      const dt = Math.min(now - last, 250); // read now: the updater runs later; cap jumps after a background tab
      last = now;
      setClock((c) => (c + dt) % end);
    }, 50);
    return () => clearInterval(id);
  }, [inView, reduce, end]);

  return clock;
}
