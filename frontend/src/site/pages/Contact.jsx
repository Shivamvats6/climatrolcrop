import React, { useState } from 'react';
import Icon from '../components/Icon';
import { Accordion, Button, Head, OpenStatus, PageHero } from '../components/common';
import { EnquiryForm } from '../components/forms';
import { useUi } from '../lib/ui';
import { Reveal, SplitTitle } from '../lib/motion';
import { company, faqs } from '../data/site';

const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(company.mapQuery)}`;

export default function Contact() {
  const { toast } = useUi();
  const [map, setMap] = useState(false);
  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); toast('Copied.'); } catch { toast(text); }
  };
  const cards = [
    { icon: 'phone', title: 'Call us', text: company.phone, href: company.phoneHref, action: 'Call now' },
    { icon: 'mail', title: 'Email sales', text: company.email, href: `mailto:${company.email}`, action: 'Write an email' },
    { icon: 'briefcase', title: 'Careers', text: company.careersEmail, href: `mailto:${company.careersEmail}`, action: 'Send your resume' },
    { icon: 'pin', title: 'Corporate office', text: company.address.join(', '), href: maps, action: 'Get directions', external: true },
  ];
  return (
    <>
      <PageHero title="Talk to our team" text="Share the product type, required cooling capacity, application and site location, and we will recommend equipment and send a quotation." crumbs={[['Contact']]}>
        <Button kind="light" href={company.phoneHref} icon="phone">Call {company.phone}</Button>
        <OpenStatus />
      </PageHero>
      <section className="sec contact-cards">
        <div className="wrap">
          {cards.map((c, i) => (
            <Reveal key={c.title} delay={i * 80} className="contact-card" data-spot="">
              <i><Icon name={c.icon} size={28} /></i>
              <h2>{c.title}</h2>
              <p>{c.text}</p>
              <a href={c.href} {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{c.action}<Icon name="right" size={16} /></a>
              <button type="button" onClick={() => copy(c.text)}>Copy</button>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="sec quote-sec" id="enquiry">
        <div className="wrap quote-grid">
          <div className="quote-side">
            <SplitTitle text="Send your requirement" />
            <p>{company.responseNote}</p>
            <p><strong>Office hours</strong><br />{company.hoursLabel}</p>
          </div>
          <Reveal className="form-card"><EnquiryForm /></Reveal>
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <Head title="Find us"><Button kind="outline" href={maps} target="_blank" rel="noopener noreferrer" icon="external">Open in Google Maps</Button></Head>
          <div className="map">
            {map
              ? <iframe title="Map showing the Climatrol corporate office" src={`https://www.google.com/maps?q=${encodeURIComponent(company.mapQuery)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              : (
                <div className="map-placeholder">
                  <Icon name="pin" size={40} />
                  <address>{company.address.map((l) => <span key={l}>{l}</span>)}</address>
                  <Button onClick={() => setMap(true)}>Load the map</Button>
                  <small>Loading the map connects to Google.</small>
                </div>
              )}
          </div>
        </div>
      </section>
      <section className="sec tint">
        <div className="wrap faq-grid">
          <Head title="Common questions" />
          <Accordion items={faqs} />
        </div>
      </section>
    </>
  );
}
