import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

export const readPath = () => {
  const raw = window.location.hash.slice(1).split('?')[0] || '/';
  return raw.startsWith('/') ? raw : '/';
};

export const isAdminPath = (path) => path === '/admin' || path.startsWith('/admin/');

export function useRoute() {
  const [path, setPath] = useState(readPath);
  useEffect(() => {
    let last = readPath();
    const onChange = () => {
      const next = readPath();
      if (next === last) return;
      last = next;
      const apply = () => {
        flushSync(() => setPath(next));
        window.scrollTo({ top: 0, behavior: 'instant' });
      };
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const admin = isAdminPath(next);
      if (document.startViewTransition && !calm && !admin && !document.hidden) {
        // A skipped transition (resize, rapid taps) still applies the update; only the animation is lost.
        const transition = document.startViewTransition(apply);
        transition.ready.catch(() => {});
      }
      else apply();
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return path;
}

export const go = (to) => { window.location.hash = to; };
