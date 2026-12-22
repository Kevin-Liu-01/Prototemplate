import { T, Var } from 'gt-next';

import { DESIGNED_BY } from '../stories';

/** The line that closes every article. */
export default function DesignCredit() {
  return (
    <p className='gtp-design-credit' data-testid='atlas-design-credit'>
      <T>
        Designed by <Var>{DESIGNED_BY}</Var>
      </T>
    </p>
  );
}
