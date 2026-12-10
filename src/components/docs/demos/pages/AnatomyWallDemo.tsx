'use client';

import { AnatomyWall } from '@/app/home/AnatomyWall';

import Plate from '../Plate';

import '@/app/prototemplate.css';
import './pages.css';

/**
 * The flagship dissected, live: the Dossier's nine sections in four states
 * each, interlocked on one unit grid. Pointing at a capture lights its
 * section's other three; under 760 pixels of window width each section
 * stacks as its own cluster.
 */
export default function AnatomyWallDemo() {
  return (
    <Plate tag='<AnatomyWall />' label='Every section of the flagship in four states' fit>
      <div className='pt-root hmx-article'>
        <div className='pt-rail'>
          <div className='pt-post'>
            <AnatomyWall />
          </div>
        </div>
      </div>
    </Plate>
  );
}
