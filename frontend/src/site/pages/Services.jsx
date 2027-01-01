import React, { useState } from 'react';
import Icon from '../components/Icon';
import { Button, Head, PageHero } from '../components/common';
import { ProcessStory } from '../components/blocks';
import { EnquiryForm } from '../components/forms';
import { Reveal, SplitTitle, prefersCalm } from '../lib/motion';
import { asset } from '../lib/data';
import { company, services } from '../data/site';

const requestForm = () => document.getElementById('service-request')?.scrollIntoView({ behavior: prefersCalm() ? 'auto' : 'smooth' });

export default function Services() {
  const [open, setOpen] = useState(0);
  return (
    <>
      <PageHero title="Engineering, installation and support" text="We help with equipment selection, installation, commissioning and maintenance, so one team is answerable for the whole system." image="photo-cold-room-commissioning-wide.webp" crumbs={[['Services']]}>
        <Button kind="light" onClick={requestForm} icon="right">Request service</Button>
        <Button kind="ghost" href={company.phoneHref} icon="phone">Call {company.phone}</Button>
      </PageHero>
      <section className="sec">
        <div className="wrap">
          <Head title="What we do" />
          <ul className="service-list">
            {services.map((s, i) => (
              <Reveal as="li" variant="rise" delay={(i % 2) * 90} key={s.title} className={open === i ? 'on' : ''} data-spot="" onMouseEnter={() => setOpen(i)}>
                <i><Icon name={s.icon} size={30} /></i>
                <div><h3>{s.title}</h3><p>{s.text}</p></div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
      <section className="sec band image-band">
        <img src={asset('photo-exhibition-booth.webp')} alt="" loading="lazy" />
        <div className="wrap band-row">
          <div>
            <h2>Annual maintenance contracts</h2>
            <p>Four or six preventive visits a year, breakdown support and written inspection records.</p>
          </div>
          <Button kind="light" href="#/amc" icon="right">Compare plans</Button>
        </div>
      </section>
      <ProcessStory />
      <section className="sec quote-sec" id="service-request">
        <div className="wrap quote-grid">
          <div className="quote-side">
            <SplitTitle text="Request a service visit" />
            <p>Tell us the equipment, what it is doing and where it is installed. Add the make and model if it was not supplied by us.</p>
            <a href={company.phoneHref} className="big-link"><Icon name="phone" />{company.phone}</a>
            <a href={`mailto:${company.email}`} className="big-link"><Icon name="mail" />{company.email}</a>
          </div>
          <Reveal className="form-card"><EnquiryForm defaultProduct="Service / AMC" submitLabel="Request service" /></Reveal>
        </div>
      </section>
    </>
  );
}
