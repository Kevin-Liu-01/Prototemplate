'use client';

import { useId, useRef, useState } from 'react';

import { Action, Choice, Toggle } from '@/components/docs/demos/controls';
import { usePictureSource, useBox } from '@/components/docs/demos/dither-lab/hooks';
import { DropZone, SourcePicker, SourceStatus } from '@/components/docs/demos/dither-lab/SourcePicker';
import { creditFor } from '@/components/docs/demos/dither-lab/sources';
import { SOCIAL_SIZES, type SocialSize } from '@/lib/social-sizes';
import { useLayoutWork } from '@/lib/use-layout-work';

import COLORS from '../../../public/brand/kit/color/colors.json';
import { drawPicture, type PictureColors, type PictureContent } from './draw-picture';

import '@/components/docs/demos/demos.css';
import '@/components/docs/demos/dither-lab/dither-lab.css';
import './picture-maker.css';

type Ground = 'ink' | 'paper';

const hex = (id: string) => COLORS.colors.find((color) => color.id === id)?.hex ?? '';

/** The one ink a ground takes, its caption colour (4.5:1 or better), and its blue. */
const GROUNDS: Record<Ground, { ground: string; ink: string; quiet: string; blue: string; lockup: string }> = {
  ink: { ground: hex('ink'), ink: hex('paper'), quiet: hex('titanium'), blue: hex('accent-lift'), lockup: 'white' },
  paper: { ground: hex('paper'), ink: hex('ink'), quiet: 'rgb(7 7 7 / 0.62)', blue: hex('accent'), lockup: 'ink' },
};

/** The wide sizes beside the tall ones, so the two columns end near one line. */
const TALL: readonly SocialSize['id'][] = ['linkedin', 'story'];
const COLUMNS = [SOCIAL_SIZES.filter((size) => !TALL.includes(size.id)), SOCIAL_SIZES.filter((size) => TALL.includes(size.id))];

/** The saved file is the master: twice the size the layout is stated in. */
const MASTER = 2;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`could not load ${src}`));
    image.src = src;
  });
}

function save(size: SocialSize, content: PictureContent): Promise<void> {
  const canvas = document.createElement('canvas');
  drawPicture(canvas, size, content, MASTER);
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (blob) {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `general-translation-${size.id}.png`;
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
      }
      resolve();
    }, 'image/png');
  });
}

type PreviewProps = { size: SocialSize; content: PictureContent | null; safe: boolean };

/** One size at the width its column gives it, drawn at the screen's own pixels. */
function Preview({ size, content, safe }: PreviewProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useBox();
  useLayoutWork(
    () => {
      if (!canvas.current || !content || box.w < 40) return;
      drawPicture(canvas.current, size, content, (box.w * Math.min(3, window.devicePixelRatio || 1)) / size.w);
    },
    { dependencies: [size, content, box.w] }
  );
  const place = (area: { x: number; y: number; w: number; h: number }) => ({
    left: `${(area.x / size.w) * 100}%`,
    top: `${(area.y / size.h) * 100}%`,
    width: `${(area.w / size.w) * 100}%`,
    height: `${(area.h / size.h) * 100}%`,
  });
  return (
    <figure className='pm-size' data-size={size.id}>
      <div className='pm-frame' ref={box.ref} style={{ aspectRatio: `${size.w} / ${size.h}` }}>
        <canvas aria-label={`${size.label} preview`} className='pm-canvas' ref={canvas} role='img' />
        {safe ? (
          <>
            {size.cuts.map((cut) => (
              <i className='pm-cut' key={`${cut.x}-${cut.y}`} style={place(cut)} title={`Cut or covered by ${cut.by}`} />
            ))}
            <i className='pm-safe' style={place(size.safe)} />
          </>
        ) : null}
      </div>
      <figcaption>
        <span>{size.label}</span>
        <button className='pm-save' disabled={!content} type='button' onClick={() => content && void save(size, content)}>
          Save PNG
        </button>
      </figcaption>
    </figure>
  );
}

/**
 * One headline laid out in every size General Translation posts: the words
 * and the logo stay inside each platform's safe area, the picture is
 * dithered in the browser, and each size saves as its master.
 */
export default function PictureMaker() {
  const headId = useId();
  const detailId = useId();
  const logoInput = useRef<HTMLInputElement>(null);
  const source = usePictureSource('earth');
  const [headline, setHeadline] = useState('Launch in every language');
  const [detail, setDetail] = useState('generaltranslation.com');
  const [ground, setGround] = useState<Ground>('ink');
  const [ink, setInk] = useState<'ink' | 'blue'>('blue');
  const [picture, setPicture] = useState(true);
  const [safe, setSafe] = useState(false);
  const [partner, setPartner] = useState<HTMLImageElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [content, setContent] = useState<PictureContent | null>(null);
  const root = useRef<HTMLElement>(null);

  useLayoutWork(
    () => {
      const el = root.current;
      if (!el) return;
      let live = true;
      const family = getComputedStyle(el).fontFamily;
      const tones = GROUNDS[ground];
      const colors: PictureColors = { ...tones, dither: ink === 'blue' ? tones.blue : tones.ink };
      /* the canvas draws whatever face is loaded, so ask for these letters first */
      void Promise.all([
        loadImage(`/brand/kit/svg/gt-lockup-stacked-${tones.lockup}.svg`),
        document.fonts.load(`500 40px ${family}`, headline),
        document.fonts.load(`400 40px ${family}`, detail),
      ])
        .then(([lockup]) => {
          if (live) setContent({ headline, detail, lockup, partner, source: picture ? source.loaded : null, colors, family });
        })
        .catch(() => {
          if (live) setError('The logo could not be loaded.');
        });
      return () => {
        live = false;
      };
    },
    { dependencies: [headline, detail, ground, ink, picture, partner, source.loaded] }
  );

  const openLogo = (file: File) => {
    loadImage(URL.createObjectURL(file))
      .then((image) => {
        setError(null);
        setPartner(image);
      })
      .catch(() => setError('The logo could not be read.'));
  };

  return (
    <figure aria-label='One headline laid out in every social size' className='dmo-plate pm' ref={root}>
      <div className='dmo-bar'>
        <div className='dmo-field pm-words'>
          <label className='dmo-field-label' htmlFor={headId}>
            Headline
          </label>
          <textarea className='dmo-input' dir='auto' id={headId} maxLength={220} rows={2} value={headline} onChange={(e) => setHeadline(e.currentTarget.value)} />
        </div>
        <div className='dmo-field pm-words'>
          <label className='dmo-field-label' htmlFor={detailId}>
            Detail
          </label>
          <textarea className='dmo-input' dir='auto' id={detailId} maxLength={220} rows={2} value={detail} onChange={(e) => setDetail(e.currentTarget.value)} />
        </div>
        <Choice
          label='Ground'
          options={[
            { value: 'ink', label: 'Ink' },
            { value: 'paper', label: 'Paper' },
          ]}
          value={ground}
          onChange={setGround}
        />
        <Choice
          label='Dither'
          options={[
            { value: 'blue', label: 'Blue' },
            { value: 'ink', label: ground === 'ink' ? 'White' : 'Ink' },
          ]}
          value={ink}
          onChange={setInk}
        />
        <Toggle label='Picture' pressed={picture} onChange={setPicture} />
        <Toggle label='Safe Areas' pressed={safe} onChange={setSafe} />
        <Action title='Set beside ours in one ink; it is never uploaded' onClick={() => (partner ? setPartner(null) : logoInput.current?.click())}>
          {partner ? 'Remove Partner Logo' : 'Add Partner Logo'}
        </Action>
        <input
          accept='image/svg+xml,image/png'
          aria-label='Open a partner logo'
          className='dl-file'
          ref={logoInput}
          tabIndex={-1}
          type='file'
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            if (file) openLogo(file);
            event.currentTarget.value = '';
          }}
        />
        <Action
          disabled={!content}
          onClick={() => {
            if (content) void SOCIAL_SIZES.reduce((done, size) => done.then(() => save(size, content)), Promise.resolve());
          }}
        >
          Save Every Size
        </Action>
        {picture ? <SourcePicker extras={['noise']} label='Picture' source={source} /> : null}
        <SourceStatus error={error ?? source.error} text={picture ? creditFor(source.id, source.fileName ?? undefined) : ''} />
      </div>
      <DropZone className='pm-sizes' onFile={source.open}>
        {COLUMNS.map((sizes) => (
          <div className='pm-col' key={sizes[0]?.id}>
            {sizes.map((size) => (
              <Preview content={content} key={size.id} safe={safe} size={size} />
            ))}
          </div>
        ))}
      </DropZone>
    </figure>
  );
}
