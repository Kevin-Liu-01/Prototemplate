'use client';

import { useRef } from 'react';


import './customers.css';

type Customer = {
  id: string;
  name: string;
  href: string;
};

/** The live order: Cursor, Ramp, Sierra, Partiful, ClickHouse, Okta (Sierra replaced Profound in gt-cloud #5784). */
const CUSTOMERS: readonly Customer[] = [
  { id: 'cursor', name: 'Cursor', href: 'https://cursor.com' },
  { id: 'ramp', name: 'Ramp', href: 'https://ramp.com' },
  { id: 'sierra', name: 'Sierra', href: 'https://sierra.ai' },
  { id: 'partiful', name: 'Partiful', href: 'https://partiful.com' },
  { id: 'clickhouse', name: 'ClickHouse', href: 'https://clickhouse.com' },
  { id: 'okta', name: 'Okta', href: 'https://www.okta.com' },
];

/**
 * Customers — the social-proof beat in the sheet's own grammar: a tc-head
 * header band (the lead lives IN the ruled band, not floating above it),
 * then ONE tc-row of six flat linked cells whose seams the row owns, rail
 * to rail. Marks stay at full ink (the spec is explicit: black/white, not
 * grey), each cell a real link out to the customer's site; the pixels come
 * from /public/logos via a background-image that swaps per theme, and the
 * link's aria-label carries the accessible name.
 */
type V0CustomersProps = {
  /** The non-terminal home speaks a different lead. */
  heading?: string;
};

export default function V0Customers({
  heading = "Trusted by the world's best companies",
}: V0CustomersProps) {
  const root = useRef<HTMLElement>(null);

  return (
    <section className='tc-sec v0-cust' id='customers' ref={root}>
      <div className='tc-head'>
        <h2 data-reveal>{heading}</h2>
      </div>

      <div className='tc-row v0-cust-row'>
        {CUSTOMERS.map((customer) => (
          <a
            aria-label={customer.name}
            className='v0-cust-cell'
            href={customer.href}
            key={customer.id}
            rel='noreferrer'
            target='_blank'
          >
            <span className={`v0-cust-mark is-${customer.id}`} aria-hidden='true' />
            {/* live's visually hidden name (gt-cloud #5483) */}
            <span className='sr-only'>{customer.name}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
