# Sources

Where every line of `SKILL.md` and the files beside it comes from. Each line added after 2026-10-06 names its memory, transcript or inventory row and its date.

## Sources of the skill as written through 2026-10-06

- gt-cloud: .agents/skills/gt-ui/SKILL.md, border-radius.md, buttons.md, colors.md, dark-mode.md, nested-surfaces.md, sibling-spacing.md, typography.md, shadcn-preset.md; .agents/skills/react-useeffect/SKILL.md; .agents/skills/gt-landing/SKILL.md; CLAUDE.md ("Code Style"); package.json (`lint`); tooling/oxlint-plugins/gt-ui.ts; .oxlintrc.json; packages/ui/package.json and components.json; apps/dashboard/components.json; packages/ui/src/components/frame/NewHeader.tsx, NewFooter.tsx, ThemeToggle.tsx, LanguageSelector.tsx; packages/ui/src/components/ui/button.tsx, LocaleFlag.tsx, scroll-area.tsx; packages/ui/src/components/icons/BrandMark.tsx, LocadexMark.tsx, PlugIcon.tsx; packages/ui/src/fumadocs/index.ts; packages/ui/src/hooks/use-mount-effect.ts; packages/ui/src/css/shared.css; apps/landing/src/app/[locale]/(home)/layout.tsx, blog/layout.tsx, not-found.tsx, docs/layout.tsx; apps/landing/src/components/landing/shared/Cta.tsx, LocaleTag.tsx, HeroField.tsx, GlyphRain.tsx, SmoothScroll.tsx; apps/landing/src/components/landing/shell/Bento.tsx, V0Footer.tsx; apps/landing/src/lib/fonts.ts; apps/dashboard/src/app/brand-tokens.css; apps/dashboard/src/components/frame/PlateRoot.tsx, PlateFoot.tsx; apps/dashboard/src/components/brand/FieldStack.tsx, moodPictures.ts. The `no-theme-icons` placement was read from the branches `k/dashboard-shell-ia` (#4977) and `k/dashboard-icon-tiers` (#5029) on 2026-10-05.
- Prototemplate: docs/LIBRARIES.md; ARCHITECTURE.md; src/app/craft/libraries.ts; DESIGN.md sections 2, 3, 11, 15 and 16; src/components/viewer/*.tsx and tokens.css; src/components/shell/Bento.tsx; src/lib/use-mount-effect.ts; .oxlintrc.json; package.json (`lint:*`); scripts/lint/oxlint-plugins/gt-ui.ts; scripts/lint/shell.mjs; scripts/lint/practices.mjs.
- wiki: skills/engineering/animated-component-libraries/SKILL.md and references/details.md ("Library Selection Protocol").
- Kevin's behavior rules, 2026-07-30 to 2026-10-03, listed with their dates in `references/behavior.md` (the onboarding credit, 2026-09-29; hover and click, 2026-10-01; the copy control, 2026-10-02 and 2026-10-03; the accessibility briefs, 2026-09-02).
- Kevin, September 2026 and 2026-09-14 (shared UI standardization; the locale-selector redesign pulled from PR #4671); the landing Cta round, 2026-08-14, landed in #4348 (one landing Cta, Title Case labels, frozen tracking slugs); Kevin, 2026-09-18 (Inter as the landing's only face, PR #4887); Kevin, 2026-09-24 and 2026-09-28 (the icon tiers in #4909, the sweep and eleven lints in #5007, merged 2026-09-29; the circle theme glyphs); Kevin, 2026-09-25 (the dashboard judged against the brand deck, the full language selector on the plate pages); PR #5029 (the dashboard icon sweep, open, stacked on #4633).

## Lines added on 2026-10-10 (system v2, lane L4)

- `references/behavior.md` section 6, the third-party widget theme rule, and its summary in `SKILL.md` ("Behavior", Forms): Kevin's memory note `responsive-audit-round` (2026-08-14, the sign-in Turnstile defect and its fix), checked against `apps/dashboard/src/components/signin/sign-in-form.tsx` on gt-cloud main on 2026-10-10. Inventory `memories.json` row "responsive-audit-round", plan row N-14.
- "Icons", the JSX-tag-only rename line: `references/icons.md` (the #5029 sweep, 2026-09-28) and the memory note `dashboard-icon-sweep`. Inventory `onboarding.json` row 21, plan row N-24; the rule was already in `references/icons.md`, and `SKILL.md` now points to it.
- The packages/ui inventory and the gt-ui rules moved to `references/shared-ui.md`, and the viewer shell to `references/viewer-shell.md`, unchanged, with summaries left in `SKILL.md`, to keep the body under the 24,000-byte budget (plan section 2.2).
- Related skills: `gt-verify` replaces `agent-browser` (inventory `skills.json` row 38, plan row N-28); the isometric skill merged into `gt-diagrams` on 2026-10-10; `gt-product-surfaces` created on 2026-10-10 (plan row N-20).

## Lines added on 2026-11-02

- "React and translation rules", the locale line, its checklist line, and `references/react.md`, "Locales": Kevin's memory note `gt-next-reviewer-patterns` (the review of gt-cloud #5542 on 2026-10-27, and Kevin's request the same day: "can we get better at using all gt next stuff in here?"). The rule covers every gt-cloud app, so it sits here and `gt-website` section 3 keeps the landing's link exception. The helper names were checked on 2026-11-02 against gt-cloud origin/main (`packages/locales/src/utils/display.ts` and `flag.ts`) and the installed `gt-next` 11 build.

## Lines added on 2026-11-09

- `references/behavior.md` section 13, "Loading states", and its summary in `SKILL.md` ("Behavior", Loading): Kevin's ruling of 2026-11-09 that the logo's motion is `GtLogoMotion` (the Meridian, then G loader and the draw-back hover) and that every surface showing a loading state, or a still logo where a loader belongs, uses it.

## Lines added on 2026-12-08

- `SKILL.md` "Selectors" and `references/behavior.md` section 4, the language selector as the landing's full dropdown, which replaces the flags-and-short-codes rule of 2026-09-03; `references/behavior.md` section 3, the mark in the plate's head, chrome that holds still and text that morphs. Sources are listed in `references/behavior.md`; the rules came from the weekly harvest of Kevin's rules, which he approved on 2026-12-08.
