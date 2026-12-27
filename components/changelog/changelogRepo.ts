import type {
  ChangelogEntry,
  ChangelogIndex,
  ChangelogRelease,
} from './changelogTypes';

// The release notes live in the app repo, and its main branch is read in the
// browser, so a release needs no commit here.
export const CHANGELOG_URL =
  'https://raw.githubusercontent.com/TMA-Cloud/TMA/main/changelog/';
export const CHANGELOG_PAGE =
  'https://github.com/TMA-Cloud/TMA/tree/main/changelog';

const BREAKING = '**Breaking:** ';

function parseEntry(line: string): ChangelogEntry {
  const text = line.slice(2);
  return text.startsWith(BREAKING)
    ? { text: text.slice(BREAKING.length), breaking: true }
    : { text, breaking: false };
}

// `cargo xtask house` in the app repo keeps the files in this shape: "> " for
// the notice, "## " for a group, and one line starting with "- " per change.
export function parseRelease(markdown: string): ChangelogRelease {
  const release: ChangelogRelease = { notice: '', groups: [] };
  for (const line of markdown.split(/\r?\n/)) {
    if (line.startsWith('> ')) {
      release.notice = line.slice(2);
    } else if (line.startsWith('## ')) {
      release.groups.push({ title: line.slice(3), entries: [] });
    } else if (line.startsWith('- ')) {
      if (!release.groups.length) {
        release.groups.push({ title: '', entries: [] });
      }
      release.groups.at(-1)?.entries.push(parseEntry(line));
    }
  }
  return release;
}

// The versions under their major number, both in the order of the index.
export function groupByMajor(versions: ChangelogIndex['versions']) {
  const majors = new Map<string, ChangelogIndex['versions']>();
  for (const v of versions) {
    const major = v.version.split('.')[0] ?? '';
    majors.set(major, [...(majors.get(major) ?? []), v]);
  }
  return [...majors];
}
