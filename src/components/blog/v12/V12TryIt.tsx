import { T } from 'gt-next';

const GUIDE = 'https://generaltranslation.com/docs/cli/v12/migration-v12';

/** The v12 post's calls to upgrade: the migration guide, then its section of prompts for a coding agent, on generaltranslation.com. */
export default function V12TryIt() {
  return (
    <section className='blog-github not-prose flex flex-wrap gap-3' data-testid='v12-try-it'>
      <a href={GUIDE} rel='noreferrer' target='_blank'>
        <T>
          <span>Upgrade to v12</span>
          <span className='blog-github-meta'>Migration Guide</span>
        </T>
      </a>
      <a href={`${GUIDE}#agent`} rel='noreferrer' target='_blank'>
        <T>
          <span>Upgrade with your agent</span>
          <span className='blog-github-meta'>Prompt for Agents</span>
        </T>
      </a>
    </section>
  );
}
