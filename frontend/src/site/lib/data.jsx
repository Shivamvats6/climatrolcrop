import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import seed from '../../../../backend/database/data/catalog.json';

const CatalogContext = createContext(null);
const published = (list) => (list || []).filter((x) => x.status === 'Published');
const fromSeed = {
  products: published(seed.products), blogs: published(seed.blogs),
  gallery: published(seed.gallery), careers: published(seed.careers), seo: {},
};

export const asset = (file) => '/assets/' + file;
export const mediaUrl = (ref) => {
  if (typeof ref !== 'string' || !ref) return '';
  if (ref.startsWith('asset:')) return asset(ref.slice(6));
  return ref.startsWith('media-') ? '/media/' + encodeURIComponent(ref) : '';
};

export function CatalogProvider({ children }) {
  // The bundled seed paints immediately; the CMS response replaces it when it arrives.
  const [state, setState] = useState({ ...fromSeed, ready: false });
  useEffect(() => {
    let alive = true;
    const load = () => fetch('/api/catalog', { headers: { Accept: 'application/json' }, cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('catalog'))))
      .then((d) => alive && setState({ products: d.products || [], blogs: d.blogs || [], gallery: d.gallery || [], careers: d.careers || [], seo: d.seo || {}, ready: true }))
      .catch(() => alive && setState((s) => ({ ...s, ready: true })));
    load();
    // Pick up edits made in the admin workspace when the visitor returns to the site.
    const onHash = (e) => { if (e.oldURL?.includes('#/admin') && !e.newURL?.includes('#/admin')) load(); };
    window.addEventListener('hashchange', onHash);
    return () => { alive = false; window.removeEventListener('hashchange', onHash); };
  }, []);
  const value = useMemo(() => state, [state]);
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export const useCatalog = () => useContext(CatalogContext);
