import React, { useState } from 'react';
import Icon from '../components/Icon';
import { Button, Cover, PageHero, Tabs } from '../components/common';
import { JournalCard, postDate } from '../components/blocks';
import { useCatalog } from '../lib/data';
import { useSaved } from '../lib/saved';
import { useUi } from '../lib/ui';
import { Reveal } from '../lib/motion';

export default function Blog() {
  const { blogs } = useCatalog();
  const { toast } = useUi();
  const [saved, toggle] = useSaved();
  const [filter, setFilter] = useState('All');
  const [q, setQ] = useState('');
  const categories = [...new Set(blogs.map((b) => b.category))];
  const terms = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const list = blogs.filter((b) => (filter === 'All' || (filter === 'Saved' ? saved.includes(b.id) : b.category === filter))
    && terms.every((t) => `${b.title} ${b.desc} ${(b.sections || []).flat().join(' ')}`.toLowerCase().includes(t)));
  const lead = filter === 'All' && !terms.length ? list[0] : null;
  const rest = lead ? list.slice(1) : list;
  const save = (id) => { toggle(id); toast(saved.includes(id) ? 'Removed from saved articles.' : 'Article saved in this browser.'); };

  return (
    <>
      <PageHero title="The refrigeration journal" text="Planning, maintenance and energy-efficient operation under Indian working conditions." crumbs={[['Journal']]} />
      <section className="sec">
        <div className="wrap">
          <div className="filters">
            <Tabs label="Filter articles" items={[['All', 'All'], ...categories.map((c) => [c, c]), ['Saved', `Saved (${saved.length})`]]} value={filter} onChange={setFilter} />
            <label className="search-box compact"><Icon name="search" size={18} />
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search articles" aria-label="Search articles" />
            </label>
          </div>
          {lead ? (
            <Reveal className="lead-post">
              <a href={`#/article/${lead.id}`} className="lead-media"><Cover image={lead.image} /></a>
              <div>
                <div className="post-meta"><span>{lead.category}</span><span>{lead.minutes || 4} min read</span></div>
                <h2><a href={`#/article/${lead.id}`}>{lead.title}</a></h2>
                <p>{lead.desc}</p>
                {lead.date ? <time dateTime={lead.date}>{postDate(lead.date)}</time> : null}
                <div className="show-actions">
                  <Button href={`#/article/${lead.id}`} icon="right">Read article</Button>
                  <Button kind="outline" onClick={() => save(lead.id)}>{saved.includes(lead.id) ? 'Saved' : 'Save for later'}</Button>
                </div>
              </div>
            </Reveal>
          ) : null}
          <div className="journal-grid">
            {rest.map((b, i) => <Reveal key={b.id} delay={(i % 3) * 90}><JournalCard post={b} saved={saved.includes(b.id)} onSave={save} /></Reveal>)}
          </div>
          {!list.length ? <p className="empty">{filter === 'Saved' && !terms.length ? 'You have not saved any articles yet. Use Save on an article to keep it here.' : 'No article matches that search.'}</p> : null}
        </div>
      </section>
    </>
  );
}
