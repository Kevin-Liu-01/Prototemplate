import { Check, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { MDXRemoteProps } from 'next-mdx-remote/rsc';
import type { AnchorHTMLAttributes, ImgHTMLAttributes } from 'react';

import Callout from '@/components/blog/Callout';
import Carousel, { CarouselItem } from '@/components/blog/Carousel';
import CuelumeCues from '@/components/blog/cuelume/CuelumeCues';
import CuelumeHearing from '@/components/blog/cuelume/CuelumeHearing';
import CuelumeOvertones from '@/components/blog/cuelume/CuelumeOvertones';
import CuelumeRepeats from '@/components/blog/cuelume/CuelumeRepeats';
import CuelumeSine from '@/components/blog/cuelume/CuelumeSine';
import CuelumeStrike from '@/components/blog/cuelume/CuelumeStrike';
import CuelumeThemes from '@/components/blog/cuelume/CuelumeThemes';
import AccuracyVsSize from '@/components/blog/fluidvoice/AccuracyVsSize';
import CleanupStyles from '@/components/blog/fluidvoice/CleanupStyles';
import CommunityNote from '@/components/blog/fluidvoice/CommunityNote';
import FleursLanguages from '@/components/blog/fluidvoice/FleursLanguages';
import LeaderboardRank from '@/components/blog/fluidvoice/LeaderboardRank';
import StarHistory from '@/components/blog/fluidvoice/StarHistory';
import FumadocsArchitecture from '@/components/blog/FumadocsArchitecture';
import GitHubLink from '@/components/blog/GitHubLink';
import HitList, { HitItem } from '@/components/blog/HitList';
import ContextVenn from '@/components/blog/icu-strings/ContextVenn';
import IcuBenchmarks from '@/components/blog/icu-strings/IcuBenchmarks';
import IcuIntlVenn from '@/components/blog/icu-strings/IcuIntlVenn';
import IntlFormatters from '@/components/blog/icu-strings/IntlFormatters';
import MeaningSplit from '@/components/blog/icu-strings/MeaningSplit';
import MessageParts from '@/components/blog/icu-strings/MessageParts';
import NombreCheck from '@/components/blog/icu-strings/NombreCheck';
import RoundTrip from '@/components/blog/icu-strings/RoundTrip';
import SyntaxCatches from '@/components/blog/icu-strings/SyntaxCatches';
import TagSplit from '@/components/blog/icu-strings/TagSplit';
import OpenSourceGrants from '@/components/blog/OpenSourceGrants';
import CallSiteDiff from '@/components/blog/paraglide/CallSiteDiff';
import ContextWindow from '@/components/blog/paraglide/ContextWindow';
import OrderSenses from '@/components/blog/paraglide/OrderSenses';
import TracingSteps from '@/components/blog/paraglide/TracingSteps';
import Spotlight from '@/components/blog/Spotlight';
import Tweet from '@/components/blog/Tweet';
import DefaultResults from '@/components/blog/v12/DefaultResults';
import OptInResults from '@/components/blog/v12/OptInResults';
import V12TryIt from '@/components/blog/v12/V12TryIt';
import Video from '@/components/blog/Video';
import { BLOG_COLUMN_SIZES, isGif } from '@/lib/blog-image-sizes';
import { PREVIOUS_MARK_PICTURE_NOTE, showsPreviousMark } from '@/lib/previous-mark';

import CodeDeck, { CodeCard } from '../d/production/sections/PostCodeDeck';

const SITE = 'https://generaltranslation.com';

/**
 * A link in a post. The posts were written for generaltranslation.com, so
 * a root-relative address that is not one of this site's blog or asset
 * paths points at the live site.
 */
function PostLink({ href = '', children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (href.startsWith('/blog') || href.startsWith('#')) {
    return (
      <Link href={href} {...rest}>
        {children}
      </Link>
    );
  }
  const target = href.startsWith('/') ? `${SITE}${href}` : href;
  return (
    <a href={target} rel='noreferrer' target='_blank' {...rest}>
      {children}
    </a>
  );
}

/**
 * A markdown image: the asset at its public path, lazy, served at the
 * column's device width (the masters are 3840px wide, and a browser-side
 * shrink softens them). Animated clips skip the optimizer. A figure that
 * shows the previous mark carries a note under it.
 */
function PostImage({ src = '', alt = '' }: ImgHTMLAttributes<HTMLImageElement>) {
  if (typeof src !== 'string' || !src) return null;
  const image = (
    <Image
      className='blog-image'
      src={src}
      alt={alt}
      width={1600}
      height={900}
      sizes={BLOG_COLUMN_SIZES}
      quality={95}
      unoptimized={isGif(src)}
    />
  );
  /* a figure the logo lock holds as history says so (src/lib/previous-mark.ts) */
  if (!showsPreviousMark(src)) return image;
  return (
    <>
      {image}
      <span className='blog-image-note'>{PREVIOUS_MARK_PICTURE_NOTE}</span>
    </>
  );
}

type Components = NonNullable<MDXRemoteProps['components']>;

/** Everything the posts reach for, under the names they use. */
export const mdxComponents: Components = {
  a: PostLink,
  img: PostImage,
  AccuracyVsSize,
  Callout,
  CallSiteDiff,
  Carousel,
  CarouselItem,
  Check,
  CleanupStyles,
  CodeCard,
  CodeDeck,
  CommunityNote,
  ContextVenn,
  ContextWindow,
  CuelumeCues,
  CuelumeHearing,
  CuelumeOvertones,
  CuelumeRepeats,
  CuelumeSine,
  CuelumeStrike,
  CuelumeThemes,
  DefaultResults,
  FleursLanguages,
  FumadocsArchitecture,
  GitHub: GitHubLink,
  HitItem,
  HitList,
  IcuBenchmarks,
  IcuIntlVenn,
  IntlFormatters,
  LeaderboardRank,
  MeaningSplit,
  MessageParts,
  NombreCheck,
  OpenSourceGrants,
  OptInResults,
  OrderSenses,
  RoundTrip,
  Spotlight,
  StarHistory,
  SyntaxCatches,
  TagSplit,
  TracingSteps,
  Tweet,
  V12TryIt,
  Video,
  X,
};
