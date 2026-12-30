import React from 'react';
import { Button, Rays } from '../components/common';
import { useUi } from '../lib/ui';

export default function NotFound() {
  const { open } = useUi();
  return (
    <section className="notfound">
      <Rays />
      <div className="wrap">
        <h1>This page is not here.</h1>
        <p>The address may have changed. Search the site, or start again from the home page.</p>
        <div className="hero-actions">
          <Button kind="light" href="#/" icon="home">Go to home</Button>
          <Button kind="ghost" onClick={() => open('search')} icon="search">Search</Button>
        </div>
      </div>
    </section>
  );
}
