import { T, Var } from 'gt-next';

import { DESIGNED_BY } from '../stories';
import AuthorNames from './AuthorNames';

/** The line that closes every article. */
export default function DesignCredit() {
  return (
    <p className='gtp-design-credit' data-testid='atlas-design-credit'>
      <T>
        Designed by{' '}
        <Var>
          <AuthorNames names={[DESIGNED_BY]} />
        </Var>
      </T>
    </p>
  );
}
