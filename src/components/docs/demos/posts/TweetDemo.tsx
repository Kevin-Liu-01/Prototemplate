'use client';

import Tweet from '@/components/blog/Tweet';

import Plate from '../Plate';

import '@/app/blog/blog.css';

/** The post tweet with the one record the production mirror vendors, the open-source grants announcement of 2026-08-19. */
export default function TweetDemo() {
  return (
    <Plate fit tag="<Tweet id='2090135549780848662' />" label='A tweet in a post, rendered from its vendored record'>
      <Tweet id='2090135549780848662' />
    </Plate>
  );
}
