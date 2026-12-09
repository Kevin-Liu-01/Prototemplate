// The types of gimbal.mjs. Written by pnpm build:gimbal-ascii (scripts/build/gimbal-ascii.mjs) from scripts/build/gimbal-ascii.json. Do not edit by hand.
export declare const GIMBAL: {
  cols: number;
  rows: number;
  fps: number;
  ramp: string;
  ansi: number[];
  table: string[];
  frames: number[][];
};
/** Frame i's rows, each GIMBAL.cols characters; frame 0 is the still. */
export declare function frame(i?: number): string[];
/** Frame i as plain text, trailing spaces trimmed. */
export declare function text(i?: number): string;
/** Frame i with 256-colour greys, for a dark terminal. */
export declare function ansi(i?: number): string;
