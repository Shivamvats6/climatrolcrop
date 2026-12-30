import React, { useCallback, useState } from 'react';
import Icon from '../components/Icon';
import Sheet from '../components/Sheet';
import { Button, Head, PageHero, Tabs } from '../components/common';
import { useCatalog } from '../lib/data';
import { submitApplication } from '../lib/api';
import { Reveal } from '../lib/motion';
import { company } from '../data/site';

function ApplyForm({ roleId, roles }) {
  const [state, setState] = useState({ busy: false, error: '', done: false });
  const submit = async (e) => {
    e.preventDefault();
    const body = new FormData(e.currentTarget);
    const file = body.get('resume');
    if (file?.size > 2 * 1024 * 1024) { setState({ busy: false, error: 'Your resume is larger than 2 MB. Attach a smaller PDF.', done: false }); return; }
    if (!file?.size) body.delete('resume');
    setState({ busy: true, error: '', done: false });
    try { await submitApplication(body); setState({ busy: false, error: '', done: true }); }
    catch (err) { setState({ busy: false, error: err.message, done: false }); }
  };
  if (state.done) {
    return (
      <div className="success" role="status">
        <span className="success-tick"><Icon name="check" size={34} /></span>
        <h3>Application received</h3>
        <p>Our team will contact you if your profile matches an opening.</p>
      </div>
    );
  }
  return (
    <form className="form" onSubmit={submit}>
      <label className="field field-wide"><span>Role</span>
        <select name="roleId" defaultValue={roleId}>
          {roles.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
          <option value="general">General application</option>
        </select>
      </label>
      <label className="field field-wide"><span>Name<b aria-hidden="true"> *</b></span><input name="name" required maxLength={100} autoComplete="name" /></label>
      <label className="field"><span>Email<b aria-hidden="true"> *</b></span><input name="email" type="email" required maxLength={254} autoComplete="email" /></label>
      <label className="field"><span>Phone</span><input name="phone" type="tel" maxLength={50} autoComplete="tel" /></label>
      <label className="field field-wide"><span>Experience</span><input name="experience" maxLength={80} placeholder="For example 3 years in service" /></label>
      <label className="field field-wide"><span>Message</span><textarea name="message" rows={3} maxLength={2000} /></label>
      <label className="field field-wide file"><span>Resume (PDF, up to 2 MB)</span><input name="resume" type="file" accept="application/pdf,.pdf" /></label>
      <label className="check field-wide"><input type="checkbox" name="consent" value="yes" required /><span>I agree that Climatrol may store these details to consider my application.</span></label>
      {state.error ? <p className="form-error field-wide" role="alert">{state.error}</p> : null}
      <div className="field-wide form-foot"><Button type="submit" icon="right" disabled={state.busy}>{state.busy ? 'Sending…' : 'Send application'}</Button></div>
    </form>
  );
}

export default function Careers() {
  const { careers } = useCatalog();
  const [department, setDepartment] = useState('All');
  const [expanded, setExpanded] = useState('');
  const [applying, setApplying] = useState(null);
  const departments = ['All', ...new Set(careers.map((c) => c.department).filter(Boolean))];
  const roles = careers.filter((c) => department === 'All' || c.department === department);
  const close = useCallback(() => setApplying(null), []);

  return (
    <>
      <PageHero title="Build refrigeration that has to work" text="We look for engineering, service, sales and production people who are interested in commercial refrigeration." image="photo-exhibition-visitors.webp" crumbs={[['Careers']]}>
        <Button kind="light" onClick={() => setApplying('general')} icon="right">Send your resume</Button>
      </PageHero>

      <section className="sec">
        <div className="wrap why-grid">
          {[['users', 'Learn on the job', 'Work alongside experienced refrigeration engineers.'], ['up', 'Grow into projects', 'Move from site work towards project responsibility.'], ['factory', 'An established maker', 'Be part of a manufacturing business that builds what it sells.']].map(([icon, title, text], i) => (
            <Reveal key={title} delay={i * 100}><i><Icon name={icon} size={30} /></i><h3>{title}</h3><p>{text}</p></Reveal>
          ))}
        </div>
      </section>

      <section className="sec tint">
        <div className="wrap">
          <Head title="Open positions" text="Openings are subject to confirmation. Apply and we will tell you where things stand." />
          <div className="filters"><Tabs label="Filter by department" items={departments.map((d) => [d, d])} value={department} onChange={setDepartment} /></div>
          <ul className="roles">
            {roles.map((r) => {
              const openRole = expanded === r.id;
              return (
                <li key={r.id} className={openRole ? 'is-open' : ''}>
                  <button type="button" className="role-head" aria-expanded={openRole} onClick={() => setExpanded(openRole ? '' : r.id)}>
                    <span><strong>{r.title}</strong><small>{r.summary}</small></span>
                    <span className="role-meta">
                      {r.location ? <span><Icon name="pin" size={16} />{r.location}</span> : null}
                      <span><Icon name="briefcase" size={16} />{r.experience || r.level}</span>
                      {r.type ? <span><Icon name="clock" size={16} />{r.type}</span> : null}
                    </span>
                    <i><Icon name="plus" /></i>
                  </button>
                  <div className="role-body" inert={!openRole}>
                    <div>
                      <p>{r.description}</p>
                      {r.skills?.length ? <ul className="chip-links">{r.skills.map((s) => <li key={s}><span>{s}</span></li>)}</ul> : null}
                      <Button onClick={() => setApplying(r.id)} icon="right">Apply for this role</Button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          {!roles.length ? <p className="empty">No openings are listed right now. You can still send a general application.</p> : null}
        </div>
      </section>

      <section className="sec band">
        <div className="wrap band-row">
          <div>
            <h2>Graduate trainee programme</h2>
            <p>Twelve months across design, production and service, for diploma and B.Tech candidates. Recruitment email: <a href={`mailto:${company.careersEmail}`}>{company.careersEmail}</a></p>
          </div>
          <Button kind="light" onClick={() => setApplying(careers.some((c) => c.id === 'graduate-trainee-refrigeration') ? 'graduate-trainee-refrigeration' : 'general')} icon="right">Apply as a trainee</Button>
        </div>
      </section>

      {applying !== null ? <Sheet title="Apply to Climatrol" variant="side" onClose={close}><ApplyForm roleId={applying} roles={careers} /></Sheet> : null}
    </>
  );
}
