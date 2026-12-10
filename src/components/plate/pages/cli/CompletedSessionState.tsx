import { T } from '@/components/plate/shims/gt-next';
import AuthFrame from '@/components/plate/pages/auth/AuthFrame';

import CloseWindowButton from './CloseWindowButton';

/** The CLI wizard once its session already carries credentials. */
export default function CompletedSessionState() {
  return (
    <AuthFrame
      status='success'
      title={<T>CLI already authorized</T>}
      lede={
        <T>
          This CLI authorization session has already been completed. You can
          return to your terminal.
        </T>
      }
    >
      <CloseWindowButton />
    </AuthFrame>
  );
}
