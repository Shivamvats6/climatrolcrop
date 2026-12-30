import { useEffect, useState } from 'react';

// Saved articles stay in this browser. Same key as the previous site, so existing bookmarks survive.
const KEY = 'clim-bookmarks';
const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };

export function useSaved() {
  const [saved, setSaved] = useState(read);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* storage unavailable */ } }, [saved]);
  const toggle = (id) => setSaved((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  return [saved, toggle];
}
