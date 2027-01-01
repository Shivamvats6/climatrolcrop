import React, { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { Cover, Fit, Head } from './common';
import { asset } from '../lib/data';
import { Reveal } from '../lib/motion';
import { clientLogos, clientNames, nameplate, processSteps, sectors, showClientNames } from '../data/site';

// Styled after the data plate riveted to a refrigeration unit.
export function Nameplate() {
  return (
    <div className="wrap nameplate-wrap">
      <Reveal as="dl" className="nameplate" data-spot="">
        {nameplate.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </Reveal>
    </div>
  );
}

export function ClientMarquee() {
  if (!showClientNames) return null;
  const half = Math.ceil(clientNames.length / 2);
  return (
    <section className="sec clients">
      <div className="wrap"><h2>Organisations listed on climatrolcorp.com</h2></div>
      {[clientNames.slice(0, half), clientNames.slice(half)].map((row, i) => (
        <div className={`marquee ${i ? 'reverse' : ''}`} key={i}>
          <ul>{row.map((n) => <li key={n} className="has-logo"><img src={asset(clientLogos[n])} alt={n} /></li>)}</ul>
          <ul aria-hidden="true">{row.map((n) => <li key={n} className="has-logo"><img src={asset(clientLogos[n])} alt="" /></li>)}</ul>
        </div>
      ))}
    </section>
  );
}

// The photograph stays pinned while the five project steps scroll past it.
export function ProcessStory({ title = 'How a project runs' }) {
  const [active, setActive] = useState(0);
  const list = useRef(null);
  useEffect(() => {
    if (!('IntersectionObserver' in window) || !list.current) return undefined;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(Number(e.target.dataset.step)); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    list.current.querySelectorAll('li').forEach((li) => io.observe(li));
    return () => io.disconnect();
  }, []);
  return (
    <section className="sec process">
      <div className="wrap">
        <Head light title={title} text="One team takes the job from the first site visit to scheduled maintenance." />
        <div className="process-grid">
          <div className="process-media">
            <div className="process-frame">
              {processSteps.map((s, i) => <Fit key={s.title} src={asset(s.image)} className={i === active ? 'on' : ''} />)}
              <span className="process-count">{active + 1} / {processSteps.length}</span>
            </div>
          </div>
          <ol className="process-list" ref={list}>
            {processSteps.map((s, i) => (
              <li key={s.title} data-step={i} className={i === active ? 'on' : ''}>
                <span className="process-num">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <Fit className="process-shot" src={asset(s.image)} min={1.2} max={1.9} />
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function SectorPanels() {
  return (
    <section className="sec sectors">
      <div className="wrap">
        <Head title="Sectors we build for" text="Each site has its own load, temperature and usage pattern." />
        <div className="sector-cards">
          {sectors.map((s, i) => (
            <Reveal key={s.id} delay={(i % 2) * 90}>
              <a href={`#/industry/${s.id}`} className="sector-card">
                <Fit src={asset(s.image)} min={1.25} max={2.6} />
                <span className="sector-card-body">
                  <i><Icon name={s.icon} size={24} /></i>
                  <strong>{s.name}</strong>
                  <span>{s.text}</span>
                  <Icon name="right" size={22} />
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export const postDate = (iso) => (iso ? new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '');

export function JournalCard({ post, saved, onSave }) {
  return (
    <article className="post-card">
      <a href={`#/article/${post.id}`}>
        <Cover image={post.image} />
        <div className="post-meta"><span>{post.category}</span><span>{post.minutes || 4} min read</span></div>
        <h3>{post.title}</h3>
        <p>{post.desc}</p>
        {post.date ? <time dateTime={post.date}>{postDate(post.date)}</time> : null}
      </a>
      {onSave ? <button type="button" className={`post-save ${saved ? 'on' : ''}`} aria-pressed={saved} onClick={() => onSave(post.id)}>{saved ? 'Saved' : 'Save'}</button> : null}
    </article>
  );
}
