'use client';

import Link from 'gt-next/link';
import { useRouter } from 'next/navigation';
import { Num, T, useGT, useLocale, Var } from 'gt-next';
import {
  Fragment,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

import type { PlateFigure, Story } from './content';
import { useLandingHref, useMountEffect } from './hooks';
import { ATLAS, localePath, storyHref } from './links';
import type { Block } from './parse';
import { platesFor } from './plates/positions';
import Plate from './plates/Plate';
import Inline from './ui/Inline';
import PressMark from './ui/PressMark';
import MaskToc from './ui/MaskToc';
import Rail, { type RailMark } from './ui/Rail';
import { SliderStyleContext } from './ui/StopSlider';
import ThemeSwitch from './ui/ThemeSwitch';
import BookBody from './BookBody';
import { landed, move, plainClick } from './transition';
import ArticleImage from './ui/ArticleImage';
import { Headline, isShort, leadOf, Mark } from './ui/Decor';
import DesignCredit from './ui/DesignCredit';
import {
  ArrowIcon,
  IndexIcon,
  LiveIcon,
  LoopIcon,
  StillIcon,
  ViewsIcon,
} from './ui/icons';
import { bylineDate, pad } from './riffle/print';
import { splitTitle } from './stories';

type Props = {
  story: Story;
  next: { slug: string; title: string } | null;
};

const WIDE = '(min-width: 1000px)';
const COVER_SCROLL = 80;
const BLOG_FRAGMENT = 'from-blog';

function subscribeToHashChange(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

/* Every story's page: the press's one reader. It owns what every look
   shares (the root with the story's look, the theme switch, the logo
   home, the crossfade in and out) and sets the story's body in its look: the
   book look (Translating Euclid) as a printed book with its pictures on a
   stage (BookBody), the others split between the text and the stage. The
   body takes the magazine's text decorations (ui/Decor.tsx, decorations.css). */
export default function Reader({ story, next }: Props) {
  const router = useRouter();
  const t = useGT();
  // the front page in the page's locale
  const locale = useLocale();
  const home = localePath(locale);
  // Safari can lose :target when hydration replaces the reader, even with the fragment still in the URL.
  const fromBlog = useSyncExternalStore(
    subscribeToHashChange,
    () => window.location.hash === `#${BLOG_FRAGMENT}`,
    () => false
  );

  useMountEffect(landed);

  return (
    <SliderStyleContext
      value={
        story.look === 'fuma'
          ? 'mask'
          : story.look === 'book'
            ? 'book'
            : 'stops'
      }
    >
      <div
        id={BLOG_FRAGMENT}
        data-from-blog={fromBlog || undefined}
        className='gtp gtp-reader'
        data-edition='magazine'
        data-look={story.look}
        data-story={story.slug}
        onClickCapture={(e) => {
          // every link home (data-home) runs the crossfade
          const link =
            e.target instanceof Element
              ? e.target.closest('a[data-home]')
              : null;
          if (!link || !plainClick(e)) return;
          e.preventDefault();
          e.stopPropagation();
          move((href) => router.push(href), home);
        }}
      >
        <ThemeSwitch />
        <Link
          href={ATLAS}
          data-home
          className='gtp-float-home'
          aria-label={t`Atlas, all stories`}
        >
          <PressMark size={26} />
        </Link>
        <BackToBlog />
        {story.look === 'book' ? (
          <BookBody story={story} />
        ) : (
          <SplitBody story={story} next={next} />
        )}
      </div>
    </SliderStyleContext>
  );
}

function BackToBlog() {
  const href = useLandingHref('/blog#atlas');
  return (
    <a className='gtp-back-blog' data-testid='atlas-back-to-blog' href={href}>
      <ArrowIcon size={15} />
      <span>
        <T>Back to blog</T>
      </span>
    </a>
  );
}

/* The split reading view: the text on the left in Katagami Text, the stage
   on the right with the figure the reader has reached, and the ruler at the
   left edge. On a narrow screen the stage goes away and each figure's plate
   sits in the text where the figure was. */
function SplitBody({ story, next }: Props) {
  const t = useGT();
  const locale = useLocale();
  const { blocks, figures } = story;
  // the paragraph that opens on the magazine's drop cap
  const lead = leadOf(blocks);
  const sub = splitTitle(story.title);
  const [plate, setPlate] = useState(0);
  const [section, setSection] = useState(0);
  const [seen, setSeen] = useState<Set<number>>(() => new Set([0, 1]));
  const [wide, setWide] = useState(true);
  const [marks, setMarks] = useState<RailMark[]>([]);
  const text = useRef<HTMLElement>(null);
  const progress = useRef<HTMLSpanElement>(null);
  const rail = useRef<HTMLElement>(null);

  const { plateOf, sectionOf, headings } = useMemo(() => {
    let s = 0;
    const sectionOf = blocks.map((b) => (b.kind === 'heading' ? ++s : s));
    const headings = blocks.flatMap((b) => (b.kind === 'heading' ? [b] : []));
    return { plateOf: platesFor(blocks), sectionOf, headings };
  }, [blocks]);

  const hitItems = useMemo(() => {
    const lists = blocks.filter(
      (b): b is Extract<Block, { kind: 'list' }> => b.kind === 'list'
    );
    return lists.at(-1)?.items ?? [];
  }, [blocks]);

  const show = (p: number) => {
    setPlate(scrollY < COVER_SCROLL ? 0 : p || figures[0]?.n || 0);
    // the plates either side and the two ahead stay mounted, so each is loaded before the reader reaches it
    setSeen((prev) =>
      prev.has(p) && prev.has(p + 2)
        ? prev
        : new Set([...prev, p - 1, p, p + 1, p + 2])
    );
  };

  useMountEffect(() => {
    const media = matchMedia(WIDE);
    const sync = () => setWide(media.matches);
    sync();
    media.addEventListener('change', sync);

    // the figure and section for the reader's place: the last block on the page whose top has passed the reading line,
    // so a jump or a fast scroll that lands between blocks still shows the right figure
    const settle = () => {
      if (scrollY < COVER_SCROLL) {
        show(0);
        setSection(0);
        return;
      }
      const placed = [
        ...(text.current?.querySelectorAll<HTMLElement>('[data-plate]') ?? []),
      ];
      // a figure's stub is hidden in the magazine, so only blocks on the page count
      const last = placed
        .filter(
          (el) =>
            el.offsetHeight > 0 &&
            el.getBoundingClientRect().top <= innerHeight * 0.4
        )
        .at(-1);
      if (!last) return;
      show(Number(last.dataset.plate ?? 0));
      setSection(Number(last.dataset.section ?? 0));
    };
    requestAnimationFrame(settle);
    // the reader's place: the rail's lit lines, and the line along the top on a phone; once the scroll rests, the
    // block on the reading line picks the figure, in case a jump carried it past the observer's band below
    let frame = 0;
    let rest = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - innerHeight;
        if (scrollY < COVER_SCROLL) setPlate(0);
        else if (figures.length) setPlate((current) => current || 1);
        const p = max > 0 ? Math.min(1, scrollY / max) : 0;
        progress.current?.style.setProperty('--p', String(p));
        rail.current?.style.setProperty('--p', String(p));
      });
      window.clearTimeout(rest);
      rest = window.setTimeout(settle, 120);
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // which block sits on the reading line
    const observer = new IntersectionObserver(
      (entries) => {
        if (scrollY < COVER_SCROLL) return;
        for (const entry of entries) {
          const el = entry.target;
          if (!entry.isIntersecting || !(el instanceof HTMLElement)) continue;
          show(Number(el.dataset.plate ?? 0));
          setSection(Number(el.dataset.section ?? 0));
        }
      },
      { rootMargin: '-38% 0px -57% 0px' }
    );
    text.current
      ?.querySelectorAll('[data-plate]')
      .forEach((el) => observer.observe(el));

    // the rail's numbered ticks sit where each section's heading reaches the top
    const measure = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (max <= 0) return;
      const list: RailMark[] = [{ key: 'top', label: story.title, at: 0 }];
      text.current?.querySelectorAll<HTMLElement>('h2[id]').forEach((h) => {
        const top = h.getBoundingClientRect().top + scrollY - 40;
        list.push({
          key: h.id,
          label: h.textContent ?? '',
          at: Math.max(0, Math.min(1, top / max)),
        });
      });
      setMarks(list);
    };
    const resize = new ResizeObserver(measure);
    if (text.current) resize.observe(text.current);
    void document.fonts?.ready.then(measure);

    return () => {
      media.removeEventListener('change', sync);
      removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
      window.clearTimeout(rest);
      observer.disconnect();
      resize.disconnect();
    };
  });

  const seekTo = (fraction: number) => {
    const max = document.documentElement.scrollHeight - innerHeight;
    scrollTo({ top: fraction * max });
  };

  const jump = (i: number) => {
    if (i === 0) return scrollTo({ top: 0 });
    const id = marks[i]?.key;
    const el = id ? document.getElementById(id) : null;
    el?.scrollIntoView({ block: 'start' });
  };

  let figureCount = 0;

  return (
    <>
      <span ref={progress} className='gtp-top-progress' aria-hidden='true' />
      <div className='gtp-reader-body'>
        {story.look === 'fuma' ? (
          <div className='gtp-fuma-nav'>
            <Link
              href={ATLAS}
              data-home
              className='gtp-fuma-home'
              aria-label={t`Atlas, all stories`}
            >
              <PressMark size={24} />
            </Link>
            <MaskToc items={headings} current={section} label={t`Sections`} />
          </div>
        ) : (
          <Rail
            marks={marks}
            current={section}
            onSeek={seekTo}
            onJump={jump}
            railRef={rail}
            label={t`Sections`}
          />
        )}

        <article ref={text} className='gtp-text'>
          <header className='gtp-title' data-plate={0} data-section={0}>
            {/* the cover's box is in the page from the first paint (shown below the wide width), so the text never moves down */}
            <div className='gtp-phone-cover'>
              <ArticleImage story={story} />
            </div>
            <h1>
              <Headline story={story} />
            </h1>
            {sub ? <p className='gtm-sub'>{sub[1]}</p> : null}
            <p className='gtm-byline'>
              <span>
                <T>
                  By{' '}
                  <b>
                    <Var>{story.authors.join(', ')}</Var>
                  </b>
                </T>
              </span>
              <span>{bylineDate(story.date, locale)}</span>
              <span>
                <T>
                  <Num>{story.minutes}</Num> minute read
                </T>
              </span>
            </p>
          </header>

          {blocks.map((block, i) => {
            const at = {
              'data-plate': plateOf[i],
              'data-section': sectionOf[i],
            };
            switch (block.kind) {
              case 'heading':
                return (
                  <h2 key={i} id={block.id} className='gtm-h2' {...at}>
                    <Mark slug={story.slug} n={(sectionOf[i] ?? 1) - 1} />
                    <span>{block.text}</span>
                  </h2>
                );
              case 'para':
                return (
                  <p
                    key={i}
                    className={i === lead ? 'gtm-lead' : undefined}
                    data-short={i === lead && isShort(block) ? '' : undefined}
                    {...at}
                  >
                    <Inline nodes={block.inline} />
                  </p>
                );
              case 'list': {
                const Tag = block.ordered ? 'ol' : 'ul';
                return (
                  <Tag key={i} {...at}>
                    {block.items.map((item, k) => (
                      <li key={k}>
                        <Inline nodes={item} />
                      </li>
                    ))}
                  </Tag>
                );
              }
              case 'rules':
                return (
                  <ul key={i} className='gtp-rules' {...at}>
                    {block.items.map((rule, k) => (
                      <li key={k} data-ok={rule.ok}>
                        <span className='gtp-rule-mark' aria-hidden='true'>
                          {rule.ok ? '✓' : '✕'}
                        </span>
                        <span className='gtp-sr'>
                          {rule.ok ? t`Do:` : t`Do not:`}{' '}
                        </span>
                        <Inline nodes={rule.inline} />
                      </li>
                    ))}
                  </ul>
                );
              case 'note':
                return (
                  <aside key={i} className='gtp-note' {...at}>
                    {block.paras.map((p, k) => (
                      <p key={k}>
                        <Inline nodes={p} />
                      </p>
                    ))}
                  </aside>
                );
              case 'figure': {
                const figure = figures[figureCount++];
                if (!figure) return null;
                // both forms are in the page from the first paint and CSS shows one per width, so nothing moves when
                // the page learns its width; the inline plate mounts its figure only where it shows, and only as the reader nears it
                return (
                  <Fragment key={i}>
                    <button
                      type='button'
                      className='gtp-stub'
                      data-testid={`atlas-figure-${figure.n}`}
                      aria-pressed={plate === figure.n}
                      data-on={plate === figure.n}
                      onClick={() => show(figure.n)}
                      {...at}
                    >
                      <FigureIcon figure={figure} />
                      <span className='gtp-mono'>
                        <T>
                          Fig. <Var>{pad(figure.n)}</Var>
                        </T>
                      </span>
                      <span className='gtp-stub-text'>
                        {figure.label ?? figure.frames[0]?.alt}
                      </span>
                      <ArrowIcon size={14} />
                    </button>
                    <div className='gtp-inline-plate' {...at}>
                      {wide ? null : (
                        <Plate
                          figure={figure}
                          hitItems={hitItems}
                          active={plate === figure.n}
                          mounted={seen.has(figure.n)}
                          inline
                        />
                      )}
                    </div>
                  </Fragment>
                );
              }
              default:
                return null;
            }
          })}

          <footer className='gtp-end'>
            <DesignCredit />
            {/* the next story's title alone, with its arrow */}
            {next ? (
              <Link href={storyHref(next.slug)}>
                {next.title}
                <ArrowIcon size={22} />
              </Link>
            ) : null}
            <Link className='gtp-end-index' href={ATLAS} data-home>
              <IndexIcon size={14} />
              <T>Back to the index</T>
            </Link>
          </footer>
        </article>

        <aside className='gtp-stage-col' aria-label={t`Figures`}>
          {wide ? (
            <div className='gtp-stage'>
              <section
                className='gtp-plate gtp-plate-cover'
                data-on={plate === 0}
                aria-hidden={plate !== 0}
                inert={plate !== 0}
                aria-label={t`Cover`}
              >
                <ArticleImage story={story} />
              </section>
              {figures.map((figure) => (
                <Plate
                  key={figure.id + figure.n}
                  figure={figure}
                  hitItems={hitItems}
                  active={plate === figure.n}
                  mounted={seen.has(figure.n)}
                />
              ))}
            </div>
          ) : null}
        </aside>
      </div>
    </>
  );
}

/** The kind of figure, as the stub and the plate head show it. */
function FigureIcon({ figure }: { figure: PlateFigure }) {
  if (figure.live) return <LiveIcon />;
  if (figure.frames.length > 1) return <ViewsIcon />;
  return figure.frames[0]?.video ? <LoopIcon /> : <StillIcon />;
}
