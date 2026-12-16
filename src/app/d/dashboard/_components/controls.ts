/** apps/dashboard-start/src/components/shell/controls.ts: the button and group classes every page shares. */
const PILL =
  'gt-press inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-md px-4 text-[14px] font-medium outline-none transition-[background-color,box-shadow,color,opacity] duration-(--dur-fast) ease-out focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40';

/** The one filled action on a page. */
export const PRIMARY = `${PILL} bg-primary text-primary-foreground hover:bg-primary/85`;

/** Every other button: a white chip raised off the panel. */
export const SECONDARY = `${PILL} bg-(--chip) text-foreground shadow-(--chip-shadow) hover:bg-(--chip-hover)`;

/** A text button with no ground until hover, for a page's secondary links. */
export const QUIET =
  'gt-press inline-flex h-8 shrink-0 items-center gap-1 rounded-md px-3 text-[14px] text-(--ink-2) outline-none transition-colors duration-(--dur-fast) ease-out hover:bg-(--plate-hover) hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring';

export const ICON_BUTTON =
  'gt-press grid size-8 shrink-0 place-items-center rounded-md text-(--titanium) outline-none transition-colors duration-(--dur-fast) ease-out hover:bg-(--plate-hover) hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-30';

/** Rows grouped on one tinted, rounded ground, as a settings pane groups them. */
export const GROUP = 'rounded-md bg-(--group) ring-1 ring-(--group-ring) ring-inset';

/** The rows of a GROUP that is not a hover list, ruled apart. */
export const GROUP_ROWS = `${GROUP} flex flex-col px-4 [&>*+*]:border-t [&>*+*]:border-(--hair-soft)`;

export const SECTION_LABEL = 'text-(--titanium) px-1 text-[13px] font-medium';

/** A link that would open a page of the current dashboard. */
export const LINK_OUT =
  'text-(--ink-2) hover:text-foreground inline-flex w-fit items-center gap-1 rounded-md text-[14px] outline-none transition-colors duration-(--dur-fast) focus-visible:ring-2 focus-visible:ring-ring';

/** One row in a RowList: a link the full width of the list. */
export const ROW_LINK =
  'group/row relative flex min-h-14 items-center gap-3 rounded-md px-3 py-2.5 text-[15px] outline-none focus-visible:ring-2 focus-visible:ring-ring';

/** A menu that floats over the page: the shell's tokens, Captions' glass and motion. */
export const MENU = 'dash-root gt-motion glass z-50 overflow-y-auto p-1.5 outline-none';

export const MENU_LABEL = 'text-(--titanium) px-2 py-1.5 text-[12px]';

export const MENU_ITEM =
  'flex h-9 cursor-pointer items-center gap-2.5 rounded-md px-2 text-[14px] outline-none select-none data-[highlighted]:bg-(--plate-active)';

export const MENU_SEPARATOR = '-mx-1.5 my-1.5 h-px bg-(--glass-line)';

/** A row that would open a page of the real dashboard stays put in the prototype. */
export function stay(event: { preventDefault: () => void }) {
  event.preventDefault();
}
