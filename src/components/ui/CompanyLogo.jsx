import React, { useState } from 'react';

// Local brand marks. Sources: Simple Icons and gilbarbara/logos (both CC0 artwork);
// the marks themselves remain trademarks of their respective owners.
const LOGOS = import.meta.glob('../../assets/logos/*.svg', { eager: true, query: '?url', import: 'default' });

const logoFor = (name) => LOGOS[`../../assets/logos/${name.toLowerCase().replace(/\s+/g, '-')}.svg`];

// Decorative: the company name is always rendered as text next to it, so if a
// logo is missing or fails to load the name alone is the fallback.
export default function CompanyLogo({ name }) {
  const [failed, setFailed] = useState(false);
  const src = logoFor(name);
  if (!src || failed) return null;

  return (
    <span className="company-logo" aria-hidden="true">
      <img src={src} alt="" draggable="false" onError={() => setFailed(true)} />
    </span>
  );
}
