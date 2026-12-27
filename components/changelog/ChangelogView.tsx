'use client';

import { useState } from 'react';
import {
  CHANGELOG_PAGE,
  CHANGELOG_URL,
  groupByMajor,
  parseRelease,
} from './changelogRepo';
import { useRemote } from './changelogHooks';
import { ReleaseNotes } from './ReleaseNotes';
import type { ChangelogIndex } from './changelogTypes';

const parseIndex = (text: string) =>
  (JSON.parse(text) as ChangelogIndex).versions;

// `?version=4.0.1` (as the app links "What's new") opens that release.
function requestedVersion() {
  if (typeof window === 'undefined') return '';
  const query = new URLSearchParams(window.location.search);
  return (query.get('version') ?? '').trim().replace(/^v/i, '');
}

export function ChangelogOverview() {
  const [picked, setPicked] = useState('');
  const index = useRemote(`${CHANGELOG_URL}index.json`, parseIndex);

  const versions = index.data ?? [];
  const wanted = picked || requestedVersion();
  const selected = versions.find((v) => v.version === wanted) ?? versions[0];
  const release = useRemote(
    selected ? `${CHANGELOG_URL}${selected.version}.md` : null,
    parseRelease,
  );

  const error = index.error || release.error;
  return (
    <div className="changelogContainer">
      {error ? (
        <p role="alert">
          The release notes could not be loaded ({error}). Read them{' '}
          <a href={CHANGELOG_PAGE}>on GitHub</a>.
        </p>
      ) : null}

      {selected ? (
        <label className="changelogPicker">
          Version
          <select
            value={selected.version}
            onChange={(e) => setPicked(e.target.value)}
          >
            {groupByMajor(versions).map(([major, list]) => (
              <optgroup key={major} label={`Version ${major}`}>
                {list.map((v) => (
                  <option key={v.version} value={v.version}>
                    {v.version}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
      ) : null}

      {index.loading || release.loading ? (
        <p>Loading release notes...</p>
      ) : null}

      {selected && release.data ? (
        <ReleaseNotes
          version={selected.version}
          date={selected.date}
          release={release.data}
        />
      ) : null}
    </div>
  );
}
