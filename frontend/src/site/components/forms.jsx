import React, { useRef, useState } from 'react';
import Icon from './Icon';
import { Button, ProductArt } from './common';
import { submitEnquiry } from '../lib/api';
import { useCatalog } from '../lib/data';
import { company } from '../data/site';

const extraChoices = ['Service / AMC', 'Spare parts', 'Other requirement'];

function useEnquiry() {
  const [state, setState] = useState({ busy: false, error: '', ref: '' });
  const send = async (data) => {
    setState({ busy: true, error: '', ref: '' });
    try {
      const saved = await submitEnquiry(data);
      setState({ busy: false, error: '', ref: saved.id.slice(0, 8).toUpperCase() });
      return true;
    } catch (e) {
      setState({ busy: false, error: e.message, ref: '' });
      return false;
    }
  };
  return [state, send, () => setState({ busy: false, error: '', ref: '' })];
}

function Success({ reference, onAgain }) {
  return (
    <div className="success" role="status">
      <span className="success-tick"><Icon name="check" size={34} /></span>
      <h3>Your requirement is with us.</h3>
      <p>Keep this reference for follow-up: <strong>{reference}</strong></p>
      <div className="success-actions">
        <Button href={company.phoneHref} kind="ghost" icon="phone">Call {company.phone}</Button>
        {onAgain ? <Button onClick={onAgain} kind="text">Send another</Button> : null}
      </div>
    </div>
  );
}

function Field({ label, wide, ...props }) {
  const Tag = props.as || 'input';
  const { as: _as, ...rest } = props;
  return (
    <label className={`field ${wide ? 'field-wide' : ''}`}>
      <span>{label}{rest.required ? <b aria-hidden="true"> *</b> : null}</span>
      <Tag {...rest} />
    </label>
  );
}

const phoneProps = { type: 'tel', name: 'phone', autoComplete: 'tel', maxLength: 30, pattern: '[0-9+\\(\\)\\- ]{6,30}', title: 'Use digits, spaces, +, - or brackets' };

export function EnquiryForm({ defaultProduct = '', defaultDetails = '', submitLabel = 'Send requirement' }) {
  const { products } = useCatalog();
  const [state, send, reset] = useEnquiry();
  const onSubmit = async (e) => {
    e.preventDefault();
    await send(Object.fromEntries(new FormData(e.currentTarget)));
  };
  if (state.ref) return <Success reference={state.ref} onAgain={reset} />;
  return (
    <form className="form" onSubmit={onSubmit}>
      <Field label="Name" name="name" required maxLength={100} autoComplete="name" />
      <Field label="Company" name="company" maxLength={150} autoComplete="organization" />
      <Field label="Phone" {...phoneProps} />
      <Field label="Email" name="email" type="email" required maxLength={254} autoComplete="email" />
      <Field label="City" name="city" maxLength={100} autoComplete="address-level2" />
      <Field label="Product or area of interest" as="select" name="product" required defaultValue={defaultProduct}>
        <option value="">Choose one</option>
        {products.map((p) => <option key={p.id}>{p.name}</option>)}
        {extraChoices.map((c) => <option key={c}>{c}</option>)}
      </Field>
      <Field label="Requirement" as="textarea" name="details" rows={4} maxLength={2800} defaultValue={defaultDetails} wide placeholder="Capacity, application and site location" />
      {state.error ? <p className="form-error field-wide" role="alert">{state.error}</p> : null}
      <div className="field-wide form-foot">
        <Button type="submit" icon="right" disabled={state.busy}>{state.busy ? 'Sending…' : submitLabel}</Button>
        <span>{company.responseNote}</span>
      </div>
    </form>
  );
}

// Three short steps: equipment, site, contact.
export function QuoteWizard({ product = '', capacity = '' }) {
  const { products } = useCatalog();
  const [step, setStep] = useState(product ? 1 : 0);
  const [choice, setChoice] = useState(product);
  const [state, send] = useEnquiry();
  const form = useRef(null);
  const titles = ['Equipment', 'Your site', 'Contact'];

  const next = () => {
    if (step === 0 && !choice) return;
    const fields = form.current.querySelectorAll(`[data-step="${step}"] input, [data-step="${step}"] textarea`);
    for (const f of fields) if (!f.reportValidity()) return;
    setStep(step + 1);
  };
  const onSubmit = async (e) => {
    e.preventDefault();
    if (step < 2) { next(); return; }
    const d = Object.fromEntries(new FormData(e.currentTarget));
    const details = [d.capacity && `Capacity needed: ${d.capacity}`, d.details].filter(Boolean).join('\n');
    await send({ name: d.name, company: d.company, phone: d.phone, email: d.email, city: d.city, product: choice, details });
  };

  if (state.ref) return <Success reference={state.ref} />;
  return (
    <form className="wizard" onSubmit={onSubmit} ref={form}>
      <ol className="wizard-steps">
        {titles.map((t, i) => <li key={t} className={i === step ? 'on' : i < step ? 'done' : ''} aria-current={i === step ? 'step' : undefined}><i>{i < step ? <Icon name="check" size={14} /> : i + 1}</i>{t}</li>)}
      </ol>
      <div data-step="0" hidden={step !== 0} className="wizard-pane">
        <div className="choice-grid" role="radiogroup" aria-label="What do you need?">
          {products.map((p) => (
            <button type="button" key={p.id} role="radio" aria-checked={choice === p.name} className={`choice ${choice === p.name ? 'on' : ''}`} onClick={() => setChoice(p.name)}>
              <ProductArt product={p} /><span>{p.name}</span>
            </button>
          ))}
          {extraChoices.map((c) => (
            <button type="button" key={c} role="radio" aria-checked={choice === c} className={`choice choice-plain ${choice === c ? 'on' : ''}`} onClick={() => setChoice(c)}>
              <Icon name={c === 'Spare parts' ? 'box' : c.startsWith('Service') ? 'wrench' : 'plus'} size={26} /><span>{c}</span>
            </button>
          ))}
        </div>
      </div>
      <div data-step="1" hidden={step !== 1} className="wizard-pane form">
        <Field label="Capacity or size needed" name="capacity" defaultValue={capacity} maxLength={120} placeholder="For example 150 L/h, or a 10 × 8 ft room" wide />
        <Field label="City" name="city" maxLength={100} autoComplete="address-level2" wide />
        <Field label="Anything else we should know" as="textarea" name="details" rows={4} maxLength={2600} wide placeholder="Application, temperature, site conditions" />
      </div>
      <div data-step="2" hidden={step !== 2} className="wizard-pane form">
        <Field label="Name" name="name" required={step === 2} maxLength={100} autoComplete="name" />
        <Field label="Company" name="company" maxLength={150} autoComplete="organization" />
        <Field label="Phone" {...phoneProps} />
        <Field label="Email" name="email" type="email" required={step === 2} maxLength={254} autoComplete="email" />
      </div>
      {state.error ? <p className="form-error" role="alert">{state.error}</p> : null}
      <div className="wizard-foot">
        {step > 0 ? <Button kind="text" onClick={() => setStep(step - 1)}>Back</Button> : <span>{choice ? `Selected: ${choice}` : 'Choose what you need'}</span>}
        {step < 2
          ? <Button key="next" icon="right" onClick={next} disabled={step === 0 && !choice}>Continue</Button>
          : <Button key="send" type="submit" icon="check" disabled={state.busy}>{state.busy ? 'Sending…' : 'Request quotation'}</Button>}
      </div>
    </form>
  );
}
