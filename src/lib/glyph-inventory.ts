/**
 * The glyph field's inventory, in a module of its own that imports nothing,
 * so pnpm build:armillary-metal loads it in Node and the gimbal's glyph
 * ending sets the same letters as the field (src/lib/glyph-field.ts, which
 * re-exports it).
 */

/**
 * The drifting inventory: letters of the eight words themselves (plus 文字,
 * 한 — writing, Korean — from the same vocabulary). Standalone-safe forms
 * only: no combining marks that would render with a dotted circle.
 */
export const GLYPHS: readonly string[] = [
  'l', 'a', 'n', 'g', 'e', 't',
  '语', '言', '文', '字',
  'ل', 'غ', 'ة',
  'भ', 'ष', 'म', 'न',
  'я', 'з', 'ы', 'к',
  '언', '어', '한',
  'γ', 'λ', 'σ', 'α',
  'ภ', 'า', 'ษ',
];
