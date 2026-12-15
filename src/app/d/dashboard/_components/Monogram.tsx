const TONES = [
  'bg-[#2f5ce0] text-(--on-accent)',
  'bg-[#5f86f2] text-(--on-accent)',
  'bg-[#9db9ff] text-[#0b1a4a]',
  'bg-[#cfe0ff] text-[#0b1a4a]',
  'bg-foreground text-background',
] as const;

function toneOf(id: string): string {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return TONES[hash % TONES.length] ?? TONES[0];
}

const BOX = {
  20: 'size-5 text-[11px]',
  24: 'size-6 text-[12px]',
  28: 'size-7 text-[13px]',
} as const;

/** A workspace's first letter on a tile in the dither's blues, the same for the same id everywhere. */
export default function Monogram({ id, name, size = 28 }: { id: string; name: string; size?: 20 | 24 | 28 }) {
  const initial = Array.from(name.trim())[0] ?? '?';
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center rounded-full font-medium uppercase ${BOX[size]} ${toneOf(id)}`}
    >
      {initial}
    </span>
  );
}
