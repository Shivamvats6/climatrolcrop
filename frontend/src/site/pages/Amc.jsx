import React, { useState } from 'react';
import Icon from '../components/Icon';
import { Accordion, Button, Head, PageHero, Tabs } from '../components/common';
import { EnquiryForm } from '../components/forms';
import { Reveal, SplitTitle, prefersCalm } from '../lib/motion';
import { amcPlans, amcSteps, company, coveredEquipment, faqs, inspectionScope } from '../data/site';

export default function Amc() {
  const [plan, setPlan] = useState('parts');
  const [chosen, setChosen] = useState('');
  const choose = (name) => {
    setChosen(name);
    document.getElementById('amc-request')?.scrollIntoView({ behavior: prefersCalm() ? 'auto' : 'smooth' });
  };
  return (
    <>
      <PageHero title="Annual maintenance contracts" text="Regular inspections, operating records and breakdown support, including eligible equipment we did not supply." image="photo-cold-room-commissioning-wide.webp" crumbs={[['Services', '#/services'], ['AMC']]}>
        <Button kind="light" onClick={() => choose('')} icon="right">Request an AMC quote</Button>
      </PageHero>

      <section className="sec">
        <div className="wrap">
          <Head title="Choose a plan" text="Published terms. Price depends on equipment type, age, number of units and location, and final terms are set out in your written quote." />
          <div className="plan-tabs"><Tabs label="Maintenance plan" items={amcPlans.map((p) => [p.id, p.name])} value={plan} onChange={setPlan} /></div>
          <div className="plans">
            {amcPlans.map((p, i) => (
              <Reveal key={p.id} delay={i * 100} className={`plan ${p.highlight ? 'best' : ''} ${plan === p.id ? 'picked' : ''}`} data-spot="">
                <h3>{p.name}</h3>
                <p>{p.lead}</p>
                <div className="plan-visits">
                  {p.visits ? <><b>{p.visits}</b><span>preventive visits<br />every year</span></> : <><b className="word">Custom</b><span>schedule for<br />each site</span></>}
                </div>
                <dl>{p.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
                <Button kind={p.highlight ? 'primary' : 'outline'} onClick={() => choose(p.name)} icon="right">Ask about this plan</Button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="sec tint">
        <div className="wrap check-grid">
          <div>
            <SplitTitle text="What gets checked" />
            <p>Planned servicing helps catch refrigerant leaks, airflow restrictions and seal or control issues before performance drops.</p>
            <h3>Covered equipment</h3>
            <ul className="chip-links">{coveredEquipment.map((c) => <li key={c}><span>{c}</span></li>)}</ul>
          </div>
          <ul className="checklist">
            {inspectionScope.map((item, i) => <Reveal as="li" variant="left" delay={(i % 5) * 70} key={item}><i><Icon name="check" size={16} /></i>{item}</Reveal>)}
          </ul>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <Head title="Getting started" />
          <ol className="steps-row">
            {amcSteps.map(([title, text], i) => (
              <Reveal as="li" delay={i * 110} key={title}>
                <span className="process-num">{i + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="sec tint">
        <div className="wrap faq-grid">
          <Head title="Common questions" />
          <Accordion items={faqs.slice(1)} />
        </div>
      </section>

      <section className="sec quote-sec" id="amc-request">
        <div className="wrap quote-grid">
          <div className="quote-side">
            <SplitTitle text="Request an AMC quote" />
            <p>List the equipment, approximate age and site locations. {chosen ? `You are asking about the ${chosen.toLowerCase()} plan.` : ''}</p>
            <a href={company.phoneHref} className="big-link"><Icon name="phone" />{company.phone}</a>
          </div>
          <Reveal className="form-card"><AmcForm key={chosen} plan={chosen} /></Reveal>
        </div>
      </section>
    </>
  );
}

function AmcForm({ plan }) {
  return <EnquiryForm defaultProduct="Service / AMC" submitLabel="Request AMC quote" defaultDetails={plan ? `AMC plan: ${plan}\n` : ''} />;
}
