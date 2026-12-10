import Link from 'next/link';

/** The page's last line: what the site is, how to take it elsewhere, and its source. */
export function HomeFoot() {
  return (
    <footer className='hm-foot'>
      <span>Prototemplate is public, and any project can build on it.</span>
      <nav aria-label='Reuse'>
        <Link href='/docs/template' prefetch={false}>
          Build on it in another project
        </Link>
        <a href='https://github.com/Kevin-Liu-01/Prototemplate' target='_blank' rel='noreferrer'>
          Source on GitHub
        </a>
      </nav>
    </footer>
  );
}
