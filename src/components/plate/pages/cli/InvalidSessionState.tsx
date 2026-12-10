import { T } from '@/components/plate/shims/gt-next';
import AuthFrame from '@/components/plate/pages/auth/AuthFrame';

import CloseWindowButton from './CloseWindowButton';

/** The CLI wizard for an unknown or expired session id. */
export default function InvalidSessionState() {
  return (
    <AuthFrame
      status='error'
      title={<T>Session expired</T>}
      lede={
        <T>
          This CLI authorization session has expired or is invalid. Start the
          CLI setup wizard again.
        </T>
      }
    >
      <CloseWindowButton />
    </AuthFrame>
  );
}
