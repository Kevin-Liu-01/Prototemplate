/* @generaltranslation/ui's grants note, which Atlas sets where a grantee post opens with it; its text is gt-cloud's packages/ui/src/lib/open-source-grants.ts. */
export function openSourceGrantsMarkdown(postHref: string, repositoryHref?: string): string {
  return [
    '*About General Translation Open-Source Grants*',
    'The open-source ethos is core to what we do at General Translation. Our flagship internationalization (i18n) libraries are open source under the MIT license.',
    ...(repositoryHref ? [`[generaltranslation/gt](${repositoryHref})`] : []),
    `We’re now supporting other open-source developers who build and maintain software for the public good, starting with $15,000 in no-strings-attached funds as well as $75,000 in credits across fifteen developers. Nominations are rolling and still open! Read more [here](${postHref}).`,
  ].join('\n\n');
}
