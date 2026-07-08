import { useState } from 'react';
import { initials } from '../lib/format';

const COLORS = [
  '#0f6cbd', '#8764b8', '#038387', '#c239b3', '#ca5010',
  '#0b6a0b', '#986f0b', '#a4262c', '#004e8c', '#5c2e91',
];

function colorFor(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return COLORS[h % COLORS.length];
}

export function Avatar({
  name,
  username,
  src,
  className = 'avatar',
}: {
  name: string;
  username: string;
  src?: string;
  className?: string;
}) {
  const [broken, setBroken] = useState(false);
  const bg = colorFor(username);

  if (src && !broken) {
    return (
      <img
        className={className}
        src={src}
        alt={name}
        style={{ background: bg }}
        onError={() => setBroken(true)}
        loading="lazy"
      />
    );
  }
  return (
    <div className={className} style={{ background: bg }} aria-hidden="true">
      {initials(name || username)}
    </div>
  );
}
