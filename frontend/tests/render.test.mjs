import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';

// Runs the production bundle in JSDOM. Run `npm run build` first.
const html = fs.readFileSync('dist/index.html', 'utf8');
const bundle = fs.readFileSync('dist/assets/' + fs.readdirSync('dist/assets').find((f) => /^index-.*\.js$/.test(f)), 'utf8');
const seed = JSON.parse(fs.readFileSync('../backend/database/data/catalog.json', 'utf8'));
const tick = (ms) => new Promise((r) => setTimeout(r, ms));
const published = (rows) => rows.filter((r) => r.status === 'Published');
const lead = {
  id: '11111111-1111-4111-8111-111111111111', name: 'Test Buyer', email: 'buyer@example.test', phone: '98765 43210', city: 'Noida',
  company: 'Sample Foods', product: 'Water Coolers', details: 'Canteen water chiller', status: 'New', notes: '', createdAt: Date.now(), revision: 1,
};

function boot(route, { authorized = false } = {}) {
  const errors = [];
  const sent = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', (e) => errors.push(e));
  virtualConsole.on('error', (...a) => errors.push(a.join(' ')));
  const dom = new JSDOM(html, { url: 'http://127.0.0.1:8000/#' + route, runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole });
  const w = dom.window;
  w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.HTMLElement.prototype.scrollTo = () => {};
  w.IntersectionObserver = class { constructor(cb) { this.cb = cb; } observe(el) { this.cb([{ target: el, isIntersecting: true, intersectionRatio: 1 }]); } unobserve() {} disconnect() {} };
  w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  const json = (body, status = 200) => new Response(JSON.stringify(body), { status });
  w.fetch = async (path, options = {}) => {
    if (path === '/api/catalog') return json(seed);
    if (path === '/api/csrf') return json({ token: 'test-token' });
    if (path === '/api/enquiries') { sent.push(JSON.parse(options.body)); return json({ id: 'abcdef12-0000-4000-8000-000000000000' }, 201); }
    if (path === '/api/admin/state' && authorized) {
      return json({ user: { role: 'admin', email: 'qa@example.test' }, revision: 1, data: { ...seed, members: [], activity: [], leads: [lead], applications: [] } });
    }
    return json({ message: 'Unauthenticated.' }, 401);
  };
  w.addEventListener('error', (e) => errors.push(e.error || e.message));
  w.eval(bundle);
  const $ = (s) => w.document.querySelector(s);
  const $$ = (s) => [...w.document.querySelectorAll(s)];
  const go = async (to, wait = 80) => { w.location.hash = '#' + to; await tick(wait); };
  const click = async (el, wait = 60) => { assert.ok(el, 'element to click'); el.click(); await tick(wait); };
  return { dom, w, errors, sent, $, $$, go, click };
}

test('every public route renders one heading', async () => {
  const { dom, errors, $, $$, go } = boot('/');
  try {
    await tick(200);
    const routes = ['/', '/products', '/product/cold-rooms', '/industries', '/industry/healthcare', '/about', '/services', '/amc',
      '/projects', '/gallery', '/careers', '/blog', '/article/' + published(seed.blogs)[0].id, '/contact'];
    for (const route of routes) {
      await go(route);
      assert.equal($$('#app main h1').length, 1, route);
      assert.doesNotMatch($('#app main h1').textContent, /not here/i, route);
    }
    await go('/no-such-page');
    assert.match($('#app main h1').textContent, /not here/i);
    assert.deepEqual(errors, []);
  } finally { dom.window.close(); }
});

test('gallery lightbox and careers filter with apply form', async () => {
  const { dom, errors, $, $$, go, click } = boot('/gallery');
  try {
    await tick(200);
    const pictures = published(seed.gallery);
    assert.equal($$('.gallery .shot').length, pictures.length);
    await click($('.gallery .shot button'));
    assert.match($('.lb-bar').textContent, new RegExp(`1 of ${pictures.length}`));
    await click($('.lightbox [aria-label="Next image"]'));
    assert.match($('.lb-bar').textContent, new RegExp(`2 of ${pictures.length}`));
    await click($('.lb-close'));
    assert.equal($('.lightbox'), null);

    await go('/careers');
    const roles = published(seed.careers);
    assert.equal($$('.roles > li').length, roles.length);
    const department = roles[0].department;
    await click($$('#app main .filters button').find((b) => b.textContent.trim() === department));
    assert.equal($$('.roles > li').length, roles.filter((r) => r.department === department).length);
    await click($('.role-head'));
    await click($('.roles .is-open .role-body .btn'));
    assert.ok($('input[type="file"]'), 'resume field');
    assert.deepEqual(errors, []);
  } finally { dom.window.close(); }
});

test('contact form sends phone and city', async () => {
  const { dom, w, errors, sent, $ } = boot('/contact');
  try {
    await tick(200);
    const form = $('#app main form');
    const fill = (name, value) => { const el = form.querySelector(`[name="${name}"]`); assert.ok(el, name); el.value = value; };
    fill('name', 'Test Buyer');
    fill('email', 'buyer@example.test');
    fill('phone', '+91 (98765) 43-210');
    fill('city', 'Noida');
    fill('details', 'Need a water chiller for a canteen.');
    form.querySelectorAll('select').forEach((s) => { s.selectedIndex = 1; });
    form.querySelectorAll('input[type="checkbox"][required]').forEach((c) => { c.checked = true; });
    assert.ok(form.checkValidity(), 'form is valid');
    form.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
    await tick(120);
    assert.equal(sent.length, 1);
    assert.equal(sent[0].phone, '+91 (98765) 43-210');
    assert.equal(sent[0].city, 'Noida');
    assert.match($('.success').textContent, /ABCDEF12/);
    assert.deepEqual(errors, []);
  } finally { dom.window.close(); }
});

test('admin login, workspace pages and enquiry contact details', async () => {
  const guest = boot('/admin/login');
  try {
    await tick(1900); // admin stylesheets never load in JSDOM, so wait out the fallback timer
    assert.ok(guest.$('#admin-email'));
    assert.ok(guest.$('#admin-password'));
    assert.equal(guest.$('#app').hidden, true);
  } finally { guest.dom.window.close(); }

  const admin = boot('/admin/overview', { authorized: true });
  try {
    await tick(1900);
    assert.ok(admin.$('#site .cms-shell'));
    assert.ok(admin.$$('link[href*="/assets/admin.css"]').length, 'admin stylesheet added');
    assert.ok(admin.$('.cms-tabbar'), 'mobile tab bar');
    for (const page of ['products', 'blogs', 'gallery', 'careers', 'applications', 'leads', 'media', 'seo', 'team', 'settings']) {
      await admin.go('/admin/' + page);
      assert.ok(admin.$('.cms-main'), page);
      if (page === 'products') assert.ok(admin.$('.cms-table td[data-label="Status"]'), 'table cells are labelled for phones');
    }
    await admin.go('/admin/leads');
    await admin.click(admin.$('[data-cms-action="lead-detail"]'));
    assert.match(admin.$('.cms-detail-fields').textContent, /98765 43210/);
    assert.match(admin.$('.cms-detail-fields').textContent, /Noida/);
    assert.equal(admin.$('.cms-lead-contact a[href^="https://wa.me/"]').getAttribute('href'), 'https://wa.me/919876543210');

    await admin.go('/', 200);
    assert.equal(admin.$('#app').hidden, false);
    assert.equal(admin.$$('link[href*="/assets/admin.css"]').length, 0, 'admin styles removed');
    assert.ok(admin.$('#app main h1'));
    assert.deepEqual(admin.errors, []);
  } finally { admin.dom.window.close(); }
});
