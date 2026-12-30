import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Icon from '../components/Icon';
import { PageHero, Tabs } from '../components/common';
import { useCatalog, mediaUrl } from '../lib/data';
import { Reveal } from '../lib/motion';

const categories = ['All', 'Projects', 'Products', 'Facility', 'Service'];

function Lightbox({ items, index, onIndex, onClose }) {
  const [zoom, setZoom] = useState(false);
  const panel = useRef(null);
  const start = useRef(null);
  const item = items[index];
  const step = useCallback((d) => { setZoom(false); onIndex((index + d + items.length) % items.length); }, [index, items.length, onIndex]);

  useEffect(() => {
    const before = document.activeElement;
    document.body.classList.add('cx-locked');
    panel.current.querySelector('.lb-close').focus();
    return () => { document.body.classList.remove('cx-locked'); before?.focus?.(); };
  }, []);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'Tab') {
        const buttons = [...panel.current.querySelectorAll('button')];
        const at = buttons.indexOf(document.activeElement);
        e.preventDefault();
        buttons[(at + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length].focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [step, onClose]);

  return createPortal(
    <div className="cx">
      <div className="lightbox" role="dialog" aria-modal="true" aria-label={item.title} ref={panel}>
        <div className="lb-bar">
          <span>{index + 1} of {items.length}</span>
          <button type="button" onClick={() => setZoom(!zoom)} aria-pressed={zoom} aria-label="Zoom"><Icon name="zoom" /></button>
          <button type="button" className="lb-close" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
        </div>
        <div className={`lb-stage ${zoom ? 'zoomed' : ''}`}
          onPointerDown={(e) => { start.current = e.clientX; }}
          onPointerUp={(e) => { const d = e.clientX - (start.current ?? e.clientX); if (!zoom && Math.abs(d) > 60) step(d < 0 ? 1 : -1); }}>
          <img key={item.id} src={mediaUrl(item.image)} alt={item.alt || item.title} draggable="false" onDoubleClick={() => setZoom(!zoom)} />
        </div>
        <div className="lb-caption">
          <button type="button" onClick={() => step(-1)} aria-label="Previous image"><Icon name="left" /></button>
          <p><strong>{item.title}</strong><span>{item.caption}</span></p>
          <button type="button" onClick={() => step(1)} aria-label="Next image"><Icon name="right" /></button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

// The first picture is large; the last one widens so the final row never has a hole.
function tileClass(i, count) {
  const names = ['shot'];
  if (i === 0) names.push(count === 1 ? 'fill-3' : 'lead');
  if (i === 1 && count === 2) names.push('tall');
  if (i === count - 1 && count > 3 && count % 3) names.push(count % 3 === 1 ? 'fill-3' : 'fill-2');
  if (i === count - 1 && count > 1 && (count - 1) % 2) names.push('m-fill');
  return names.join(' ');
}

export default function Gallery() {
  const { gallery } = useCatalog();
  const [category, setCategory] = useState('All');
  const [layout, setLayout] = useState('grid');
  const [at, setAt] = useState(null);
  const items = gallery.filter((g) => mediaUrl(g.image) && (category === 'All' || g.category === category));
  const illustrative = gallery.length > 0 && gallery.every((g) => String(g.image).startsWith('asset:'));
  const close = useCallback(() => setAt(null), []);

  return (
    <>
      <PageHero title="Equipment and workshop gallery" text="Our equipment, installation work and refrigeration technology." crumbs={[['Gallery']]} />
      <section className="sec">
        <div className="wrap">
          <div className="filters">
            <Tabs label="Filter gallery" items={categories.map((c) => [c, c])} value={category} onChange={(c) => { setCategory(c); setAt(null); }} />
            <div className="layout-switch" role="group" aria-label="Layout">
              <button type="button" className={layout === 'grid' ? 'on' : ''} aria-pressed={layout === 'grid'} onClick={() => setLayout('grid')} aria-label="Grid view"><Icon name="grid" size={18} /></button>
              <button type="button" className={layout === 'list' ? 'on' : ''} aria-pressed={layout === 'list'} onClick={() => setLayout('list')} aria-label="List view"><Icon name="menu" size={18} /></button>
            </div>
          </div>
          {illustrative ? <p className="note">These images are illustrative. Approved photographs of installations will replace them.</p> : null}
          <div className={`gallery gallery-${layout}`}>
            {items.map((g, i) => (
              <Reveal key={`${category}-${g.id}`} variant="zoom" delay={(i % 3) * 80} className={tileClass(i, items.length)}>
                <button type="button" onClick={() => setAt(i)} data-spot="">
                  <img src={mediaUrl(g.image)} alt={g.alt || g.title} loading="lazy" />
                  <span><strong>{g.title}</strong><small>{g.caption}</small></span>
                </button>
              </Reveal>
            ))}
          </div>
          {!items.length ? <p className="empty">There are no images in this category yet.</p> : null}
        </div>
      </section>
      {at !== null && items[at] ? <Lightbox items={items} index={at} onIndex={setAt} onClose={close} /> : null}
    </>
  );
}
