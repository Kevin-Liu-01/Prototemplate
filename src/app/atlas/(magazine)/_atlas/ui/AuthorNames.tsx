import { Fragment } from 'react';

import { useLandingHref } from '../hooks';
import type { LandingPath } from '../links';
import { authorPath } from '../stories';

type Props = { names: readonly string[] };

/** Names as a byline prints them, each a link to its author's page. */
export default function AuthorNames({ names }: Props) {
  return names.map((name, i) => {
    const path = authorPath(name);
    return (
      <Fragment key={name}>
        {i > 0 && ', '}
        {path ? <AuthorLink name={name} path={path} /> : name}
      </Fragment>
    );
  });
}

function AuthorLink({ name, path }: { name: string; path: LandingPath }) {
  return (
    <a className='gtp-author' href={useLandingHref(path)}>
      {name}
    </a>
  );
}
