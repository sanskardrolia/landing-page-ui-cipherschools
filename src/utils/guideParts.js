import { useEffect, useLayoutEffect, useState } from 'react';

/* Shared by the first-visit guides (pages/DesignGuide.jsx, pages/StartGuide.jsx) */

export const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isPhone = () => window.innerWidth <= 900;

/* Steps through `times` (ms per frame) and starts over; returns the current frame */
export const useFrames = (times) => {
  const [at, setAt] = useState(() => (calm() ? times.length - 1 : 0));
  const wait = times[at];
  const count = times.length;
  useEffect(() => {
    if (calm()) return undefined;
    const t = setTimeout(() => setAt((at + 1) % count), wait);
    return () => clearTimeout(t);
  }, [at, wait, count]);
  return at;
};

/* Where things are on screen, kept up to date while the page scrolls or changes size */
export const useRects = (selectors) => {
  const key = selectors.join('|');
  const [rects, setRects] = useState([]);
  useLayoutEffect(() => {
    const read = () => {
      const next = key.split('|').map((s) => {
        const r = s && document.querySelector(s)?.getBoundingClientRect();
        return r && r.width ? { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } : null;
      });
      setRects((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next));
    };
    read();
    const t = setInterval(read, 120);
    window.addEventListener('resize', read);
    window.addEventListener('scroll', read, true);
    return () => { clearInterval(t); window.removeEventListener('resize', read); window.removeEventListener('scroll', read, true); };
  }, [key]);
  return rects;
};

/* Switch off everything on the page except the given parts (and what holds them) */
export const switchOff = (keep) => {
  const off = [];
  const walk = (el) => {
    if (keep.includes(el)) return;
    if (keep.some((k) => el.contains(k))) { [...el.children].forEach(walk); return; }
    if (!el.inert) { el.inert = true; off.push(el); }
  };
  document.querySelectorAll('.dx-main, .dx-side').forEach(walk);
  return () => off.forEach((el) => { el.inert = false; });
};

/* Where a guide is drawn. On a direct page load .dx isn't in the document yet at first render, so it's null for a frame. */
export const useGuideHost = () => {
  const [host, setHost] = useState(() => document.querySelector('.dx'));
  useEffect(() => {
    if (host) return undefined;
    const t = requestAnimationFrame(() => setHost(document.querySelector('.dx') || document.body));
    return () => cancelAnimationFrame(t);
  }, [host]);
  return host;
};
