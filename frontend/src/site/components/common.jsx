import React, { useEffect, useState } from 'react';
import Icon from './Icon';
import { asset, mediaUrl } from '../lib/data';
import { company } from '../data/site';
import { Reveal, SplitTitle } from '../lib/motion';

export function Logo({ light = false }) {
  return <img className="logo" src={asset(light ? 'logo-white.png' : 'logo-full.png')} alt="Climatrol Corporation" width="220" height="44" />;
}

export function Button({ href, onClick, kind = 'primary', icon, children, type = 'button', ...rest }) {
  const content = <><span>{children}</span>{icon ? <Icon name={icon} size={18} /> : null}</>;
  const className = `btn btn-${kind}`;
  return href
    ? <a className={className} href={href} onClick={onClick} data-magnet="" {...rest}>{content}</a>
    : <button className={className} type={type} onClick={onClick} data-magnet="" {...rest}>{content}</button>;
}

// Cut-out equipment render from the product sprite, or the image chosen in the CMS.
export function ProductArt({ product, className = '' }) {
  const custom = mediaUrl(product.mediaId);
  if (custom) return <div className={`art art-photo ${className}`}><img src={custom} alt={product.name} loading="lazy" /></div>;
  const i = product.idx || 0;
  return <div className={`art ${className}`} role="img" aria-label={`Illustrative ${product.name}`}><span style={{ backgroundImage: `url(${asset('products.webp')})`, backgroundPosition: `${((i % 4) * 100) / 3}% ${i > 3 ? 100 : 0}%` }} /></div>;
}

// Journal covers: 0–3 pick a quadrant of the editorial sprite, otherwise a CMS image.
export function Cover({ image, className = '' }) {
  const custom = mediaUrl(image);
  if (custom) return <div className={`cover ${className}`}><img src={custom} alt="" loading="lazy" /></div>;
  const i = Number(image) || 0;
  return <div className={`cover ${className}`} aria-hidden="true"><span style={{ backgroundImage: `url(${asset('editorial.webp')})`, backgroundPosition: `${(i % 2) * 100}% ${i > 1 ? 100 : 0}%` }} /></div>;
}

export function openStatus(now = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(now).map((p) => [p.type, p.value]));
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
  const minute = (Number(parts.hour) % 24) * 60 + Number(parts.minute);
  const open = company.openDays.includes(day) && minute >= company.openMinute && minute < company.closeMinute;
  if (open) return { open, text: 'Office open until 6:30 PM' };
  const laterToday = company.openDays.includes(day) && minute < company.openMinute;
  const next = laterToday ? 'today' : company.openDays.includes((day + 1) % 7) ? 'tomorrow' : 'on Monday';
  return { open, text: `Opens ${next} at 9:30 AM` };
}

export function OpenStatus() {
  const [status, setStatus] = useState(openStatus);
  useEffect(() => { const t = setInterval(() => setStatus(openStatus()), 60000); return () => clearInterval(t); }, []);
  return <span className={`status ${status.open ? 'is-open' : ''}`}><i />{status.text}</span>;
}

// The radiating blades of the logo mark, used as a brand graphic.
export function Rays({ className = '' }) {
  return (
    <svg className={`rays ${className}`} viewBox="-100 -100 200 200" aria-hidden="true">
      {Array.from({ length: 36 }, (_, i) => <path key={i} d="M-1.3 -34 L-2.9 -98 L2.9 -98 L1.3 -34 Z" transform={`rotate(${i * 10})`} />)}
    </svg>
  );
}

export function Head({ title, text, children, light = false }) {
  return (
    <div className={`head ${light ? 'head-light' : ''}`}>
      <SplitTitle text={title} />
      {(text || children) ? <Reveal className="head-side" delay={120}>{text ? <p>{text}</p> : null}{children}</Reveal> : null}
    </div>
  );
}

export function PageHero({ title, text, image, crumbs = [], children }) {
  return (
    <section className="phero">
      <Rays className="phero-rays" />
      <div className="wrap phero-grid">
        <div className="phero-copy">
          <nav className="crumbs" aria-label="Breadcrumb">
            <a href="#/">Home</a>
            {crumbs.map(([label, href]) => <React.Fragment key={label}><Icon name="right" size={14} />{href ? <a href={href}>{label}</a> : <span aria-current="page">{label}</span>}</React.Fragment>)}
          </nav>
          <SplitTitle as="h1" text={title} />
          {text ? <p className="phero-text">{text}</p> : null}
          {children ? <div className="phero-actions">{children}</div> : null}
        </div>
        {image ? <div className="phero-media">{typeof image === 'string' ? <img src={asset(image)} alt="" /> : image}</div> : null}
      </div>
    </section>
  );
}

export function Tabs({ items, value, onChange, label }) {
  return (
    <div className="tabs" role="group" aria-label={label}>
      {items.map(([id, text]) => <button key={id} type="button" className={value === id ? 'on' : ''} aria-pressed={value === id} onClick={() => onChange(id)}>{text}</button>)}
    </div>
  );
}

export function Accordion({ items }) {
  return (
    <div className="accordion">
      {items.map(([q, a]) => (
        <details key={q}>
          <summary>{q}<span className="acc-x"><Icon name="plus" size={18} /></span></summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}
