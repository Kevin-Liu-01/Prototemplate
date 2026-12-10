import { T } from '@/components/plate/shims/gt-next';
import AuthFrame from '@/components/plate/pages/auth/AuthFrame';

/**
 * The device page when the session's network is not allowed in. Under sm
 * the glyph sits above the words, as on the consent page's terminal state,
 * so the heading keeps two lines on a 288px column.
 */
export default function BlockedState() {
  return (
    <AuthFrame
      testId='device-ip-blocked'
      status='error'
      stacked
      title={<T>Network access restricted</T>}
      lede={
        <T>
          Your organization restricts dashboard access to trusted network
          locations. Connect from an allowed network and reload this page to
          continue.
        </T>
      }
    />
  );
}
