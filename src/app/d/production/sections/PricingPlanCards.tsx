'use client';

import {
  BoltIcon,
  BuildingLibraryIcon,
  CreditCardIcon,
  PencilSquareIcon,
} from '@heroicons/react/24/solid';
import { SiGithub } from '@icons-pack/react-simple-icons';
import type { ReactNode } from 'react';

import { ENTERPRISE_BENEFITS } from './enterprise-benefits';
import LocadexMark from './LocadexMark';
import PricingHelp from './PricingHelp';
import { PROD_PLAN_CTAS } from './pricing-links';
import { USAGE_RATES_URL } from './site-links';

import './pricing.css';

/** One solid 18px mark: `children` are the white mask silhouettes. */
function IncMark({ id, children }: { id: string; children: ReactNode }) {
  const mask = `pricing-inc-${id}-mask`;
  return (
    <span className='pricing-plan-inc-mark' aria-hidden='true'>
      <svg viewBox='0 0 100 100' preserveAspectRatio='xMidYMid meet'>
        <mask id={mask}>{children}</mask>
        <rect width='100' height='100' mask={`url(#${mask})`} />
      </svg>
    </span>
  );
}

type UnlimitedFeature = 'projects' | 'users' | 'languages';

function UnlimitedMark({
  feature,
  id,
}: {
  feature: UnlimitedFeature;
  id: string;
}) {
  let silhouette: ReactNode;

  if (feature === 'projects') {
    silhouette = (
      <path
        d='M6 30 L6 78 Q6 84 12 84 L88 84 Q94 84 94 78 L94 38 Q94 32 88 32 L48 32 L40 22 Q38 19 34 19 L12 19 Q6 19 6 25 Z'
        fill='white'
      />
    );
  } else if (feature === 'users') {
    silhouette = (
      <>
        <circle cx='34' cy='26' r='13' fill='white' />
        <path d='M8 78 V68 A26 26 0 0 1 60 68 V78 Z' fill='white' />
        <circle
          cx='62'
          cy='22'
          r='16'
          fill='white'
          stroke='black'
          strokeWidth='5'
        />
        <path
          d='M30 80 V70 A31 31 0 0 1 92 70 V80 Z'
          fill='white'
          stroke='black'
          strokeWidth='5'
        />
      </>
    );
  } else {
    silhouette = (
      <>
        <circle cx='50' cy='52' r='34' fill='white' />
        <ellipse
          cx='50'
          cy='52'
          rx='14'
          ry='34'
          fill='none'
          stroke='black'
          strokeWidth='4'
        />
        <line x1='16' y1='52' x2='84' y2='52' stroke='black' strokeWidth='4' />
      </>
    );
  }

  return <IncMark id={id}>{silhouette}</IncMark>;
}

function UnlimitedPlanFeatureItems({ idPrefix }: { idPrefix: string }) {
  return (
    <>
      <li>
        <UnlimitedMark feature='projects' id={`${idPrefix}-projects`} />
        Unlimited projects
      </li>
      <li>
        <UnlimitedMark feature='users' id={`${idPrefix}-users`} />
        Unlimited users
      </li>
      <li>
        <UnlimitedMark feature='languages' id={`${idPrefix}-languages`} />
        Unlimited languages
      </li>
    </>
  );
}

/**
 * Every-plan allowances live directly in both cards with the same
 * dithered marks. Starter carries every item in one continuous ledger;
 * Enterprise follows the shared allowances with its three weighted
 * pillars. Both cards ride one subgrid skeleton (name, price, blurb,
 * body, CTA), so every beat lands on a shared line no matter how the
 * copy wraps.
 */
export default function PricingPlanCards() {
  const usage = USAGE_RATES_URL;

  return (
    <section className='tc-sec pricing-plans'>
      <div className='pricing-plan-grid'>
        <article className='pricing-plan-card'>
          <div className='pricing-plan-top'>
            <div className='pricing-plan-name'>
              <BoltIcon aria-hidden='true' />
              <h3>Starter</h3>
            </div>
          </div>
          <div className='pricing-plan-price'>$0</div>
          <p className='pricing-plan-blurb'>For individuals and small teams</p>
          <div className='pricing-plan-body'>
            <ul className='pricing-plan-features'>
              <UnlimitedPlanFeatureItems idPrefix='starter' />
              <li>
                <PencilSquareIcon aria-hidden='true' />
                Translation Editor
              </li>
              <li>
                <SiGithub aria-hidden='true' />
                GitHub Integration
              </li>
              <li>
                <LocadexMark aria-hidden='true' />
                Locadex Agent Automations
              </li>
              <li>
                <CreditCardIcon aria-hidden='true' />
                <a
                  className='pricing-plan-usage-link'
                  href={usage}
                  rel='noopener noreferrer'
                  target='_blank'
                >
                  Usage-based pricing
                </a>
                <PricingHelp>
                  <span>
                    Limited free usage, then charged only for what you use.{' '}
                    <a className='pricing-help-more' href={usage}>
                      Read more
                    </a>
                  </span>
                </PricingHelp>
              </li>
            </ul>
          </div>
          <a className='pricing-plan-cta' href={PROD_PLAN_CTAS.starter}>
            Get Started
          </a>
        </article>

        <article className='pricing-plan-card is-reco'>
          <div className='pricing-plan-top'>
            <div className='pricing-plan-name'>
              <BuildingLibraryIcon aria-hidden='true' />
              <h3>Enterprise</h3>
            </div>
            <span className='pricing-plan-badge'>Recommended</span>
          </div>
          <div className='pricing-plan-price'>Contact us</div>
          <p className='pricing-plan-blurb'>
            For large teams with complex localization needs
          </p>
          <div className='pricing-plan-body'>
            <ul className='pricing-plan-features pricing-plan-unlimited'>
              <UnlimitedPlanFeatureItems idPrefix='enterprise' />
            </ul>
            {ENTERPRISE_BENEFITS.map((benefit) => (
              <div className='pricing-plan-group' key={benefit.id}>
                <benefit.icon aria-hidden='true' />
                <div>
                  <h4>{benefit.title}</h4>
                  <p>{benefit.description}</p>
                </div>
              </div>
            ))}
          </div>
          <a
            className='pricing-plan-cta is-solid'
            href={PROD_PLAN_CTAS.enterpriseContact}
          >
            Contact Us
          </a>
        </article>
      </div>
    </section>
  );
}
