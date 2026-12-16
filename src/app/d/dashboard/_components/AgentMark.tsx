import type { SVGProps } from 'react';

import type { AgentLetter } from '../_lib/fixtures';

const GLYPHS: Record<AgentLetter, string> = {
  sigma: 'Σ',
  delta: 'Δ',
  omega: 'Ω',
  phi: 'Φ',
  gamma: 'Γ',
  theta: 'Θ',
};

/** A Locadex agent's Greek capital, set in Palatino. */
export default function AgentMark({ letter, ...props }: { letter: AgentLetter } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox='0 0 24 24' aria-hidden {...props}>
      <text x='12' y='19.4' textAnchor='middle' fill='currentColor' fontSize='21' className='dash-classic'>
        {GLYPHS[letter]}
      </text>
    </svg>
  );
}
