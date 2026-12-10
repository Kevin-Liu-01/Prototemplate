import Link from 'next/link';

/** The page's last line: what the site is, how to take it elsewhere, its source, and the credit for the walk's shader. */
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
        <a href='https://x.com/sabosugi/status/2081742206847828171' target='_blank' rel='noreferrer'>
          Prismatic shader by @sabosugi
        </a>
      </nav>
    </footer>
  );
}
