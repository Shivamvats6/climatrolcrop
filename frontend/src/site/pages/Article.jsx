import React, { useRef, useState } from 'react';
import Icon from '../components/Icon';
import { Button, Cover, Head, Rays } from '../components/common';
import { JournalCard, postDate } from '../components/blocks';
import NotFound from './NotFound';
import { useCatalog } from '../lib/data';
import { useSaved } from '../lib/saved';
import { useUi } from '../lib/ui';
import { SplitTitle, prefersCalm, useScrollFrame } from '../lib/motion';
import { company } from '../data/site';

export default function Article({ id }) {
  const { blogs, ready } = useCatalog();
  const { toast, open } = useUi();
  const [saved, toggle] = useSaved();
  const [size, setSize] = useState(1);
  const [active, setActive] = useState(0);
  const body = useRef(null);
  const meter = useRef(null);
  const post = blogs.find((b) => b.id === id);

  useScrollFrame(() => {
    const el = body.current;
    if (!el || !meter.current) return;
    const r = el.getBoundingClientRect();
    const done = Math.max(0, Math.min(1, (window.innerHeight - r.top - 110) / Math.max(1, r.height)));
    meter.current.style.transform = `scaleX(${done})`;
    let current = 0;
    el.querySelectorAll('section').forEach((s, i) => { if (s.getBoundingClientRect().top < 220) current = i; });
    setActive(current);
  });

  if (!post) return ready ? <NotFound /> : <div className="loading" role="status">Loading article</div>;
  const sections = post.sections || [];
  const related = blogs.filter((b) => b.id !== id).sort((a, b) => (b.category === post.category) - (a.category === post.category)).slice(0, 3);
  const jump = (i) => body.current.querySelectorAll('section')[i]?.scrollIntoView({ behavior: prefersCalm() ? 'auto' : 'smooth' });
  const isSaved = saved.includes(id);
  const share = async () => {
    const data = { title: `${post.title} | ${company.name}`, url: window.location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(data.url); toast('Link copied.'); }
    } catch (e) { if (e.name !== 'AbortError') toast('Copy the address from your browser to share this article.'); }
  };

  return (
    <article className="article">
      <div className="read-meter" ref={meter} aria-hidden="true" />
      <header className="article-head">
        <Rays className="phero-rays" />
        <div className="wrap narrow">
          <nav className="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a><Icon name="right" size={14} /><a href="#/blog">Journal</a></nav>
          <div className="post-meta"><span>{post.category}</span><span>{post.minutes || 4} min read</span>{post.date ? <time dateTime={post.date}>{postDate(post.date)}</time> : null}</div>
          <SplitTitle as="h1" text={post.title} />
          <p>{post.desc}</p>
        </div>
      </header>
      <div className="wrap"><Cover image={post.image} className="article-cover" /></div>
      <div className="wrap article-grid">
        <aside className="article-side">
          {sections.length > 1 ? (
            <nav aria-label="In this article">
              <h2>In this article</h2>
              <ul>{sections.map(([title], i) => <li key={i}><button type="button" className={active === i ? 'on' : ''} onClick={() => jump(i)}>{title}</button></li>)}</ul>
            </nav>
          ) : null}
          <div className="article-tools">
            <button type="button" className="icon-btn" aria-pressed={isSaved} onClick={() => { toggle(id); toast(isSaved ? 'Removed from saved articles.' : 'Article saved in this browser.'); }}><Icon name={isSaved ? 'check' : 'book'} size={18} /><span>{isSaved ? 'Saved' : 'Save'}</span></button>
            <button type="button" className="icon-btn" onClick={share}><Icon name="share" size={18} /><span>Share</span></button>
            <button type="button" className="icon-btn" onClick={() => setSize((s) => (s + 1) % 3)} aria-label="Change text size"><span aria-hidden="true">Aa</span><span>Text size</span></button>
          </div>
        </aside>
        <div className={`article-body size-${size}`} ref={body}>
          {sections.map(([title, text], i) => (
            <section key={i}>
              <h2>{title}</h2>
              {String(text).split('\n').filter(Boolean).map((line, j) => <p key={j}>{line}</p>)}
            </section>
          ))}
          <div className="article-cta">
            <h2>Planning a cooling project?</h2>
            <p>Share your requirement and our team will recommend equipment.</p>
            <Button onClick={() => open('quote')} icon="right">Request a quote</Button>
          </div>
        </div>
      </div>
      {related.length ? (
        <section className="sec tint">
          <div className="wrap">
            <Head title="Keep reading"><Button kind="outline" href="#/blog" icon="right">All articles</Button></Head>
            <div className="journal-grid">{related.map((b) => <JournalCard key={b.id} post={b} />)}</div>
          </div>
        </section>
      ) : null}
    </article>
  );
}
