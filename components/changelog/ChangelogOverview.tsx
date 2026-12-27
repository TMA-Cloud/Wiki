import { asMarkdown, md } from 'fumadocs-core/server';
import { ChangelogOverview as ChangelogOverviewView } from './ChangelogView';
import { CHANGELOG_PAGE } from './changelogRepo';

// The changelog is fetched in the browser, so the llms Markdown output points
// at its source instead of an empty client component.
export function ChangelogOverview() {
  if (asMarkdown()) {
    return md`Release notes are loaded live from the [changelog folder of the TMA Cloud repository](${CHANGELOG_PAGE}).

`;
  }

  return <ChangelogOverviewView />;
}
