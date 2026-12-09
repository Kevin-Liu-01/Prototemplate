// The types of gimbal.mjs. Written by pnpm build:gimbal-ascii (scripts/build/gimbal-ascii.mjs) from scripts/build/gimbal-ascii.json. Do not edit by hand.
export declare const GIMBAL: {
  cols: number;
  rows: number;
  fps: number;
  ramp: string;
  ansi: number[];
  table: string[];
  frames: number[][];
  logo: { fps: number; frames: number[][] };
};
/** 'turn' turns the parted rings from the still; 'logo' holds the logo, turns the rings and lands on the logo. */
export type Lap = 'turn' | 'logo';
/** Frame i's rows of the lap, each GIMBAL.cols characters: in 'turn' frame 0 is the still, in 'logo' it is the logo. */
export declare function frame(i?: number, lap?: Lap): string[];
/** Frame i of the lap as plain text, trailing spaces trimmed. */
export declare function text(i?: number, lap?: Lap): string;
/** Frame i of the lap with 256-colour greys, for a dark terminal. */
export declare function ansi(i?: number, lap?: Lap): string;
