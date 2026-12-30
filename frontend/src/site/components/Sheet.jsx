import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Icon from './Icon';

const focusable = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex="0"]';

// Bottom sheet on phones, centred dialog or side panel on larger screens.
export default function Sheet({ title, onClose, variant = 'dialog', children }) {
  const panel = useRef(null);
  const drag = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const before = document.activeElement;
    document.body.classList.add('cx-locked');
    const node = panel.current;
    (node.querySelector('[data-autofocus]') || node.querySelector('.sheet-x'))?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); closeRef.current(); return; }
      if (e.key !== 'Tab') return;
      const items = [...node.querySelectorAll(focusable)].filter((x) => !x.closest('[hidden]'));
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('cx-locked');
      before?.focus?.();
    };
  }, []);

  // Swipe the handle or header down to dismiss on touch screens.
  const down = (e) => {
    if (e.pointerType === 'mouse' || e.target.closest('button')) return;
    drag.current = e.clientY;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const move = (e) => {
    if (drag.current === null) return;
    panel.current.style.transform = `translateY(${Math.max(0, e.clientY - drag.current)}px)`;
  };
  const up = (e) => {
    if (drag.current === null) return;
    const distance = e.clientY - drag.current;
    drag.current = null;
    panel.current.style.transform = '';
    if (distance > 110) onClose();
  };

  return createPortal(
    <div className="cx">
      <div className={`sheet sheet-${variant}`}>
        <div className="sheet-scrim" onClick={onClose} />
        <section className="sheet-panel" role="dialog" aria-modal="true" aria-label={title} ref={panel}>
          <header className="sheet-head" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            <span className="sheet-grip" aria-hidden="true" />
            <h2>{title}</h2>
            <button type="button" className="sheet-x" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
          </header>
          <div className="sheet-body">{children}</div>
        </section>
      </div>
    </div>,
    document.body,
  );
}
