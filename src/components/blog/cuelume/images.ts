/** Each figure as the published image the post showed before it, for the Markdown twin. */
export const FIGURE_IMAGES: Record<string, { src: string; alt: string }> = {
  CuelumeCues: {
    src: '/static/blogs/daniel-white/cues.webp',
    alt: 'Cuelume’s fourteen cues in two groups, interactions (tap, type, select, toggle, open, close, navigate) and states (success, error, warning, loading, ready, attention, count), each beside the outline of its loudness over its own length, with tap in green',
  },
  CuelumeHearing: {
    src: '/static/blogs/daniel-white/hearing.webp',
    alt: 'Two bars: sight at 1×, and hearing solid to 20× and dithered on to 100×, credited to Seth Horowitz, NPR, 2015',
  },
  CuelumeStrike: {
    src: '/static/blogs/daniel-white/strike.webp',
    alt: 'The first 12 ms of the success cue on one scale: the green noise burst is over within about 3 ms while the white pitch trace is still swelling in',
  },
  CuelumeSine: {
    src: '/static/blogs/daniel-white/sine.webp',
    alt: 'A sine, a square, and a sawtooth wave at tap’s 1,175 Hz, each beside its frequencies from 0 to 10 kHz: the sine is one line, while the square and the sawtooth add overtones that run past the 5 kHz line',
  },
  CuelumeOvertones: {
    src: '/static/blogs/daniel-white/overtones.webp',
    alt: 'The ready cue’s glass note and its two overtones as bands over half a second: 392 Hz rings for 0.50 s, and its quieter overtones at 1,082 Hz and 2,117 Hz end at 0.23 s and 0.14 s',
  },
  CuelumeRepeats: {
    src: '/static/blogs/daniel-white/repeats.webp',
    alt: 'Eight plays of tap whose peaks rise and fall within dashed lines at 12 percent above and below, over eight plays of success whose peaks sit on one line',
  },
  CuelumeThemes: {
    src: '/static/blogs/daniel-white/themes.webp',
    alt: 'The tap cue in the default, mech, bubble, and press themes over the same 0.2 seconds, its clicks above each line and its pitch below: a glass ring of about 80 ms in default, a dry click gone within 20 ms in mech, tones and no click in bubble, and in press a click over a deep note that swells in, with a lighter click 90 ms later as it lets go',
  },
};
