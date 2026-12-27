import React from 'react';
import type { ChangelogEntry, ChangelogRelease } from './changelogTypes';

// Backticked spans become <code>; everything else stays text.
function InlineCode({ text }: { text: string }) {
  return (
    <>
      {text
        .split(/(`[^`]+`)/)
        .map((part, i) =>
          part.startsWith('`') && part.endsWith('`') && part.length > 1 ? (
            <code key={i}>{part.slice(1, -1)}</code>
          ) : (
            <React.Fragment key={i}>{part}</React.Fragment>
          ),
        )}
    </>
  );
}

function EntryList({ entries }: { entries: ChangelogEntry[] }) {
  // Breaking changes come first in their group; the rest keep their order.
  const sorted = [
    ...entries.filter((e) => e.breaking),
    ...entries.filter((e) => !e.breaking),
  ];
  return (
    <ul className="changelogList">
      {sorted.map((entry, i) => (
        <li key={i}>
          {entry.breaking ? (
            <>
              <strong className="changelogBreaking">Breaking:</strong>{' '}
            </>
          ) : null}
          <InlineCode text={entry.text} />
        </li>
      ))}
    </ul>
  );
}

// The body of one release: its notice, then its changes under their headings.
export function ReleaseNotes({
  version,
  date,
  release,
}: {
  version: string;
  date: string;
  release: ChangelogRelease;
}) {
  return (
    <div>
      <h2>v{version}</h2>
      <p className="changelogDate">
        Released <time dateTime={date}>{date}</time>
      </p>

      {release.notice ? (
        <p className="changelogNotice">
          <InlineCode text={release.notice} />
        </p>
      ) : null}

      {release.groups.map((group, i) => (
        <section key={i}>
          {group.title ? (
            <h3 className="changelogGroup">{group.title}</h3>
          ) : null}
          <EntryList entries={group.entries} />
        </section>
      ))}
    </div>
  );
}
