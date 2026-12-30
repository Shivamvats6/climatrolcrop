import React, { useEffect, useRef, useState } from 'react';

export const prefersCalm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useInView({ threshold = 0.15, rootMargin = '0px 0px -6% 0px' } = {}) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return undefined;
    if (!('IntersectionObserver' in window)) { setSeen(true); return undefined; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setSeen(true); io.disconnect(); }
    }, { threshold, rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [seen, threshold, rootMargin]);
  return [ref, seen];
}

// variant: rise | wipe | left | zoom
export function Reveal({ as: Tag = 'div', variant = 'rise', delay = 0, className = '', style, children, ...rest }) {
  const [ref, seen] = useInView({ threshold: 0.08 });
  return (
    <Tag ref={ref} className={`rv rv-${variant} ${seen ? 'is-in' : ''} ${className}`} style={{ '--d': `${delay}ms`, ...style }} {...rest}>
      {children}
    </Tag>
  );
}

// Headline whose words rise out of a mask, one after another.
export function SplitTitle({ as: Tag = 'h2', text, className = '', delay = 0, ...rest }) {
  const [ref, seen] = useInView({ threshold: 0.2 });
  const words = text.split(' ');
  return (
    <Tag ref={ref} className={`split ${seen ? 'is-in' : ''} ${className}`} aria-label={text} {...rest}>
      {words.map((w, i) => (
        <React.Fragment key={i}>
          <span className="split-w" aria-hidden="true"><span style={{ '--d': `${delay + i * 55}ms` }}>{w}</span></span>
          {i < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </Tag>
  );
}

// Calls `fn` on scroll and resize, at most once per frame.
export function useScrollFrame(fn) {
  const saved = useRef(fn);
  saved.current = fn;
  useEffect(() => {
    let raf = 0;
    const run = () => { raf = 0; saved.current(); };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(run); };
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);
}

// Paragraph whose words darken as the reader scrolls through it.
export function ScrollText({ text, className = '' }) {
  const ref = useRef(null);
  const words = text.split(' ');
  useScrollFrame(() => {
    const el = ref.current;
    if (!el) return;
    const spans = el.children;
    if (prefersCalm()) { for (const s of spans) s.classList.add('lit'); return; }
    const r = el.getBoundingClientRect();
    const progress = (window.innerHeight * 0.88 - r.top) / (r.height + window.innerHeight * 0.34);
    const lit = Math.round(Math.max(0, Math.min(1, progress)) * words.length);
    for (let i = 0; i < spans.length; i += 1) spans[i].classList.toggle('lit', i < lit);
  });
  return <p ref={ref} className={`scroll-text ${className}`}>{words.map((w, i) => <span key={i}>{w} </span>)}</p>;
}

// Moves its child slightly against the scroll direction.
export function Parallax({ amount = 40, className = '', children }) {
  const ref = useRef(null);
  useScrollFrame(() => {
    const el = ref.current;
    if (!el || prefersCalm()) return;
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    const p = (r.top + r.height / 2 - window.innerHeight / 2) / (window.innerHeight / 2 + r.height / 2);
    el.style.setProperty('--py', `${(-p * amount).toFixed(1)}px`);
  });
  return <div ref={ref} className={`parallax ${className}`}>{children}</div>;
}

// Number that eases to each new value (used by the temperature readout).
export function useTween(target, ms = 600) {
  const [value, setValue] = useState(target);
  const current = useRef(target);
  useEffect(() => {
    if (prefersCalm()) { current.current = target; setValue(target); return undefined; }
    const from = current.current;
    let raf = 0, start = 0;
    const step = (t) => {
      if (!start) start = t;
      const k = Math.min(1, (t - start) / ms);
      current.current = from + (target - from) * (1 - (1 - k) ** 3);
      setValue(current.current);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return value;
}

// One delegated pointer listener drives spotlight, tilt and magnetic effects.
export function usePointerEffects(rootRef) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    let last = null;
    const reset = (el) => { el?.style.removeProperty('--tx'); el?.style.removeProperty('--ty'); el?.style.removeProperty('--rx'); el?.style.removeProperty('--ry'); };
    const move = (e) => {
      if (!fine.matches || prefersCalm()) return;
      const el = e.target.closest?.('[data-spot],[data-tilt],[data-magnet]') || null;
      if (el !== last) { reset(last); last = el; }
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
      if (el.hasAttribute('data-tilt')) { el.style.setProperty('--rx', `${((0.5 - y) * 5).toFixed(2)}deg`); el.style.setProperty('--ry', `${((x - 0.5) * 6).toFixed(2)}deg`); }
      if (el.hasAttribute('data-magnet')) { el.style.setProperty('--tx', `${((x - 0.5) * 10).toFixed(1)}px`); el.style.setProperty('--ty', `${((y - 0.5) * 8).toFixed(1)}px`); }
    };
    const leave = () => { reset(last); last = null; };
    root.addEventListener('pointermove', move, { passive: true });
    root.addEventListener('pointerleave', leave);
    return () => { root.removeEventListener('pointermove', move); root.removeEventListener('pointerleave', leave); };
  }, [rootRef]);
}
