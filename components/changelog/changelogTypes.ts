// The released versions, newest first (changelog/index.json in the app repo).
export type ChangelogIndex = {
  versions: Array<{ version: string; date: string }>;
};

// One change. Text may hold `code`.
export type ChangelogEntry = { text: string; breaking: boolean };

// Entries under one heading; releases before 4.0.0 have no headings.
export type ChangelogGroup = { title: string; entries: ChangelogEntry[] };

export type ChangelogRelease = {
  // One sentence of upgrade guidance, shown above the changes.
  notice: string;
  groups: ChangelogGroup[];
};
