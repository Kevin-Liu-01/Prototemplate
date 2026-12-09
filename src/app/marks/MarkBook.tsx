'use client';

import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

import './mark-book.css';

/**
 * The parts the marks' file pages share, /marks/ascii, /marks/gimbal and /marks/armillary:
 * a section of the book with its divider, a set of download links, a list
 * of terms, and a version of a mark as GIFs or films on each ground with
 * its downloads. Each page passes the public folder its files sit in.
 */

/** One file of a page, with its size in bytes, read by the server page. */
export type MarkFile = { file: string; label: string; bytes: number };
/** A file shown on one ground. */
export type GroundFile = MarkFile & { ground: string };

/** The toolbar's count of a page's sections. */
export const sectionsIn = (n: number) => `${n} ${n === 1 ? 'section' : 'sections'}`;

/** A file's size for a download link. */
export const kb = (bytes: number) => `${Math.max(1, Math.round(bytes / 1024))} KB`;

/** The download links of a set of files in `dir`, each with its size. */
export function Downloads({ dir, files }: { dir: string; files: readonly MarkFile[] }) {
  return (
    <p className='mf-files'>
      <span className='mf-verb'>Download</span>
      {files.map((f) => (
        <a key={f.file} download href={`${dir}/${f.file}`}>
          {f.label} <small>{kb(f.bytes)}</small>
        </a>
      ))}
    </p>
  );
}

export function Terms({ items }: { items: readonly { term: string; body: ReactNode }[] }) {
  return (
    <dl className='mf-terms'>
      {items.map((item) => (
        <div key={item.term}>
          <dt>{item.term}</dt>
          <dd>{item.body}</dd>
        </div>
      ))}
    </dl>
  );
}

type SectionProps = { id: string; n: number; fact: string; title: string; lead: string; active: boolean; children: ReactNode };

/** One section of the book: the shared divider, its h2 and its lead, and its fact in the gutter note. */
export function Section({ id, n, fact, title, lead, active, children }: SectionProps) {
  return (
    <section className={cn('pt-book-part mf-sec', active && 'is-active')} data-id={id} aria-labelledby={`mf-${id}`}>
      <div className='pt-book-sec'>
        <small>
          <span>Section {n}</span>
          <span>{fact}</span>
        </small>
        <div>
          <h2 id={`mf-${id}`}>{title}</h2>
          <p>{lead}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

/** A version as GIFs: its GIF on each ground, then its downloads, every file other than a GIF among the downloads only. */
export function InkGifs({ dir, files, alt, size = 496, wide = false }: { dir: string; files: readonly GroundFile[]; alt: string; size?: number; wide?: boolean }) {
  return (
    <div className='mf-body'>
      <div className={cn('mf-gifs', wide && 'is-wide')}>
        {files
          .filter((f) => f.file.endsWith('.gif'))
          .map((f) => (
            <figure key={f.file} className='mf-fig'>
              <img className='mf-gif' src={`${dir}/${f.file}`} width={size} height={size} alt={`${alt}, ${f.ground.toLowerCase()}`} loading='lazy' decoding='async' />
              <figcaption>
                <h3>{f.ground}</h3>
              </figcaption>
            </figure>
          ))}
      </div>
      <Downloads dir={dir} files={files} />
    </div>
  );
}

/** A version as a film: each ground's video, playing muted on a loop, then its downloads. */
export function InkFilms({ dir, files, label }: { dir: string; files: readonly GroundFile[]; label: string }) {
  return (
    <div className='mf-body'>
      <div className='mf-gifs is-wide'>
        {files.map((f) => (
          <figure key={f.file} className='mf-fig'>
            <video className='mf-gif' src={`${dir}/${f.file}`} width={720} height={720} aria-label={`${label}, ${f.ground.toLowerCase()}`} autoPlay muted loop playsInline preload='metadata' />
            <figcaption>
              <h3>{f.ground}</h3>
            </figcaption>
          </figure>
        ))}
      </div>
      <Downloads dir={dir} files={files} />
    </div>
  );
}
