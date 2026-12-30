import React, { useEffect, useState } from 'react';
import Icon from './Icon';
import { Logo } from './common';
import { useUi } from '../lib/ui';
import { useScrollFrame } from '../lib/motion';
import { company } from '../data/site';
import { asset } from '../lib/data';

const tabs = [
  { id: 'home', label: 'Home', icon: 'home', href: '#/', match: [''] },
  { id: 'products', label: 'Products', icon: 'grid', href: '#/products', match: ['products', 'product'] },
  { id: 'quote', label: 'Get quote', icon: 'quote' },
  { id: 'services', label: 'Services', icon: 'wrench', href: '#/services', match: ['services', 'amc'] },
  { id: 'menu', label: 'Menu', icon: 'menu' },
];

export function TopBar({ path, title }) {
  const { open } = useUi();
  const [solid, setSolid] = useState(false);
  useScrollFrame(() => setSolid(window.scrollY > 36));
  const home = path === '/';
  const back = () => {
    const section = path.split('/')[1];
    const parent = { product: '/products', article: '/blog', industry: '/industries' }[section] || '/';
    window.location.hash = parent;
  };
  return (
    <header className={`top ${solid ? 'is-solid' : ''}`}>
      {home
        ? <a href="#/" className="top-logo" aria-label="Climatrol home"><Logo light={!solid} /></a>
        : <>
          <button type="button" className="top-btn" onClick={back} aria-label="Back"><Icon name="left" /></button>
          <span className="top-title"><img src={asset('logo-mark.png')} alt="" />{title}</span>
        </>}
      <button type="button" className="top-btn" onClick={() => open('search')} aria-label="Search"><Icon name="search" /></button>
      <a className="top-btn" href={company.phoneHref} aria-label={`Call ${company.phone}`}><Icon name="phone" /></a>
    </header>
  );
}

export function TabBar({ path }) {
  const { open, sheet } = useUi();
  const section = path.split('/')[1] || '';
  const activeTab = tabs.find((t) => t.match?.includes(section))?.id || 'menu';
  const current = sheet?.name === 'menu' ? 'menu' : activeTab;
  const tap = () => navigator.vibrate?.(8);
  return (
    <nav className="tabbar" aria-label="App navigation">
      {tabs.map((t) => {
        if (t.id === 'quote') {
          return <button key={t.id} type="button" className="tab-quote" onClick={() => { tap(); open('quote'); }}><i><Icon name={t.icon} size={24} /></i><span>{t.label}</span></button>;
        }
        const Tag = t.href ? 'a' : 'button';
        const props = t.href ? { href: t.href } : { type: 'button' };
        return (
          <Tag key={t.id} {...props} className={current === t.id ? 'on' : ''} aria-current={t.href && current === t.id ? 'page' : undefined}
            onClick={() => { tap(); if (t.id === 'menu') open('menu'); }}>
            <i><Icon name={t.icon} size={22} /></i><span>{t.label}</span>
          </Tag>
        );
      })}
    </nav>
  );
}

// Holds the browser's install prompt until the visitor asks for it.
let deferredInstall = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstall = e; window.dispatchEvent(new Event('cx-installable')); });

export function useInstall() {
  const [available, setAvailable] = useState(!!deferredInstall);
  useEffect(() => {
    const on = () => setAvailable(true);
    window.addEventListener('cx-installable', on);
    return () => window.removeEventListener('cx-installable', on);
  }, []);
  const install = async () => {
    if (!deferredInstall) return;
    deferredInstall.prompt();
    await deferredInstall.userChoice;
    deferredInstall = null;
    setAvailable(false);
  };
  return [available, install];
}
