'use client';

import GtLogoArmillary from '@/components/brand/GtLogoArmillary';

import Plate from './Plate';

/** The armillary loader at 96 and 32 pixels: the logo's rings turn out of their planes once a lap and land on the logo. */
export default function GtLogoArmillaryDemo() {
  return (
    <Plate fit moves label='The armillary loader at 96 and 32 pixels' stageClassName='dmo-logo-motion' tag='<GtLogoArmillary />'>
      <div className='dmo-logo-motion-row'>
        <GtLogoArmillary size={96} label='Loading' />
        <GtLogoArmillary size={32} label='Loading' />
      </div>
    </Plate>
  );
}
