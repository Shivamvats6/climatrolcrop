import React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { AdminDashboard, View } from './components/ExperienceView';
import AdminLogin from './components/AdminLogin';
import { startExperience } from 'virtual:climatrol-experience';
import SiteApp from './site/SiteApp';
import { isAdminPath, readPath } from './site/lib/router';
import './react.css';

// Two applications share the page:
//   the public website      src/site        React components, drawn into #app
//   the admin workspace     src/experience  drawn into #site, started on the first visit to #/admin
if (location.pathname !== '/') history.replaceState(null, '', '/' + (location.hash || '#' + location.pathname));

const app = document.getElementById('app');
const container = document.getElementById('site');
const overlay = document.getElementById('overlay');
const legacyOnly = [container, overlay, document.getElementById('toast'), document.querySelector('body > .skip')].filter(Boolean);

createRoot(app).render(<SiteApp />);

const mainRoot = createRoot(container);
const modalRoot = createRoot(overlay);
let pageRevision = 0;
let modalRevision = 0;
const mountPage = (screen) => flushSync(() => mainRoot.render(screen
  ? (screen.login ? <AdminLogin key={++pageRevision} {...screen} /> : <AdminDashboard key={++pageRevision} html={screen.admin} />)
  : null));
const mountOverlay = (html) => flushSync(() => modalRoot.render(html ? <View key={++modalRevision} html={html} /> : null));

// Tables turn into cards on phones; each cell needs to know its column name.
function labelTables() {
  container.querySelectorAll('.cms-table').forEach((table) => {
    const names = [...table.querySelectorAll('thead th')].map((th) => th.textContent.trim());
    table.querySelectorAll('tbody tr').forEach((row) => [...row.children].forEach((cell, i) => {
      if (names[i] && names[i] !== 'Actions') cell.setAttribute('data-label', names[i]);
    }));
  });
}
new MutationObserver(labelTables).observe(container, { childList: true, subtree: true });

// The admin stylesheet styles bare elements, so it is only present while the workspace is open.
const adminSheets = ['/assets/admin.css?v=5'].map((href) => {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  return link;
});
function loadAdminSheets() {
  const missing = adminSheets.filter((link) => !link.isConnected);
  if (!missing.length) return Promise.resolve();
  return new Promise((resolve) => {
    let left = missing.length;
    const done = () => { left -= 1; if (!left) resolve(); };
    missing.forEach((link) => { link.onload = done; link.onerror = done; document.head.appendChild(link); });
    setTimeout(resolve, 1500);
  });
}

let workspaceStarted = false;
async function syncWorkspace() {
  const admin = isAdminPath(readPath());
  document.documentElement.classList.toggle('cx-public', !admin);
  app.hidden = admin;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', admin ? '#ffffff' : '#04192b');
  legacyOnly.forEach((el) => { el.hidden = !admin; });
  if (!admin) {
    adminSheets.forEach((link) => link.remove());
    return;
  }
  await loadAdminSheets();
  if (!workspaceStarted && isAdminPath(readPath())) {
    workspaceStarted = true;
    startExperience({ mountPage, mountOverlay });
  }
}
window.addEventListener('hashchange', syncWorkspace);
syncWorkspace();
