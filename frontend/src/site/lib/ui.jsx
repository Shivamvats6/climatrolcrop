import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

const UiContext = createContext(null);
export const useUi = () => useContext(UiContext);

export function UiProvider({ children }) {
  const [sheet, setSheet] = useState(null);
  const [message, setMessage] = useState('');
  const [compare, setCompare] = useState([]);
  const timer = useRef(0);

  const open = useCallback((name, props = {}) => setSheet({ name, props, key: Date.now() }), []);
  const close = useCallback(() => setSheet(null), []);
  const toast = useCallback((text) => {
    clearTimeout(timer.current);
    setMessage(text);
    timer.current = setTimeout(() => setMessage(''), 3400);
  }, []);
  const toggleCompare = useCallback((id) => {
    setCompare((list) => {
      if (list.includes(id)) return list.filter((x) => x !== id);
      if (list.length >= 3) { toast('You can compare up to three products.'); return list; }
      return [...list, id];
    });
  }, [toast]);

  const value = useMemo(() => ({ sheet, open, close, message, toast, compare, toggleCompare, clearCompare: () => setCompare([]) }), [sheet, open, close, message, toast, compare, toggleCompare]);
  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
}
