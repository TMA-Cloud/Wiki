---
title: 'Testing'
description: 'Run the unit and end-to-end tests, the house rules and the git hooks.'
---

Run the unit and end-to-end tests, the house rules and the git hooks.

## Overview

TMA Cloud is one Rust workspace. Unit tests live next to the code in each crate and run
from a clean checkout with no services, and so do the suites for both apps' interface and
the API client. One end-to-end suite talks to real infrastructure.

| Suite              | Location                             | Needs                                                                        |
| ------------------ | ------------------------------------ | ---------------------------------------------------------------------------- |
| Unit (every crate) | `#[cfg(test)]` modules in `src/`     | Nothing                                                                      |
| Server end to end  | `crates/tma-server/tests/api/`       | PostgreSQL, Redis and an S3-compatible bucket                                |
| Server cache       | `crates/tma-server/tests/cache.rs`   | Redis                                                                        |
| Web and desktop UI | `crates/tma-ui/tests/apps/`          | Nothing (an in-memory server, no window)                                     |
| API client         | `crates/tma-client/tests/`           | Nothing (an in-memory server)                                                |
| Cloud Drive core   | `crates/tma-drive/src/core/tests.rs` | Nothing (an in-memory backend)                                               |
| Load test          | `crates/tma-drive/examples/load`     | A throwaway server; see [Load Testing](/docs/guides/operations/load-testing) |

## Commands

Run from the repository root.

```bash
cargo xtask ci
```

Run what CI runs: the format check (rustfmt for Rust, Prettier for Markdown, YAML, JSON,
HTML and CSS), the house rules below, Clippy with warnings as errors, every test that needs no services,
and Clippy for the WebAssembly build of the web app. Exits non-zero on failure. Without
Node.js the Prettier half is skipped with a note; CI always runs it.

```bash
cargo xtask fmt
```

Format everything: `cargo fmt` and Prettier 3.10.1 through `npx`. Add `--check` to only
report.

```bash
cargo xtask house
```

Check the project's own rules, which rustfmt and Clippy do not cover:

- No source file over 400 lines of code. Blank lines, comments and the test module do
  not count. Clippy separately limits functions to 150 lines.
- No run of 10 or more identical code lines in two places, and no two functions with the
  same body of 3 or more lines, whatever their names.
- No dependency that a crate's code never names. One needed only for a feature or for
  linking is listed under `[package.metadata.cargo-machete] ignored`.
- Interface colours come from the theme, never literal values, and text uses the ASCII
  apostrophe.

Deprecated and unused code is refused by the compiler itself, not only in CI: the
workspace lints deny `deprecated` and the whole `unused` group, so `cargo check`,
`cargo build` and `trunk build` fail on a deprecated call or an unused import, variable,
function, field or result. A lint can be silenced only with
`#[expect(lint, reason = "...")]`; Clippy rejects `#[allow]` and missing reasons, and an
`expect` that nothing triggers any more is itself an error, so a stale suppression
cannot hide dead code.

`cargo xtask house --sizes` lists the largest files. `cargo xtask house --near` also finds
copies that differ only in strings or numbers; it flags look-alike data tables too, so
it is a review aid rather than a CI check.

```bash
cargo test --workspace
```

Run every test that needs no services. The server suites skip themselves without the
`TMA_TEST_*` variables.

```bash
cargo test -p tma-drive
```

Run one crate's tests (here, Cloud Drive).

### End-to-end Tests

```bash
cargo test -p tma-server --test api --test cache
```

Each test starts the real server and background worker on a free port, with a database and
bucket of its own, and drives them through the same API client the apps use. See
[End-to-end Setup](#end-to-end-setup) first. Without the variables below, the tests report
that they were skipped and pass; with `TMA_TEST_REQUIRED=1`, as in CI, they fail instead.

## Demo Instance

```bash
cargo xtask demo
```

Starts a complete local instance with sample data, for trying the interface by hand or
letting an AI agent drive it. Needs Docker. It starts PostgreSQL, Redis,
a RustFS bucket and TMA Office from `docker-compose.demo.yml` (ports 55432, 56379, 59000
and 3200 on 127.0.0.1), builds the web app with Trunk, runs
the server from the checkout at `http://127.0.0.1:3100`, and fills it through the API.
The server listens on 127.0.0.1 only (`LISTEN_ADDRESS`), so no firewall asks about it.
The server keeps running until it is stopped.

Every account uses the password `demo-password`:

| Email              | Name        | Role                                                 |
| ------------------ | ----------- | ---------------------------------------------------- |
| `admin@demo.test`  | Alex Morgan | First user                                           |
| `jordan@demo.test` | Jordan Lee  | Member with a 1 GB storage limit                     |
| `editor@demo.test` | Sam Rivera  | Sub-user of Alex: download, upload, modify and share |
| `viewer@demo.test` | Riley Chen  | Sub-user of Alex: download only                      |

Documents open with the released image of TMA Office. To try a checkout of
[tma-office](https://github.com/TMA-Cloud/tma-office) instead, run `cargo xtask pages` and
`cargo run --release -p tma-office` there first: the demo uses what already runs on port 3200.

Alex's files cover a Word file, a workbook, slides, a PDF, code, pictures and nested folders, with two
starred items, a shared folder and a file in the trash. Storage is set in Settings >
Storage, sign-up is open, and the upload limit is 2 GB.

Every run starts from empty data. Ctrl+C stops the server and the desktop app and
removes the demo: the desktop demo's Cloud Drive folder, the containers and their data.
When the run was ended another way (a killed terminal or background task),
`cargo xtask demo down` does the same, stopping the processes the run started.

| Option        | What it does                                                         |
| ------------- | -------------------------------------------------------------------- |
| `--keep`      | Keep the data: do not delete it before the run or after it           |
| `--port N`    | Serve on another port                                                |
| `--seed-only` | Seed a demo server that is already running, then exit                |
| `--desktop`   | Also open the desktop app, signed in as Alex                         |
| `down`        | `cargo xtask demo down`: stop the demo and delete everything it made |
| `ui ...`      | Drive the desktop app from a shell (see below)                       |

With `--desktop`, the desktop app opens as "TMA Cloud Demo": its own window, settings,
saved sign-in and Cloud Drive folder (`TMA Cloud Demo` in the home folder), so it runs
beside an installed copy without changing it, and it never updates itself. The
`TMA_CLOUD_DEMO` variable (the server URL) turns this profile on.

The demo app also takes commands from `cargo xtask demo ui`, so an agent can test it
from a shell without controlling the screen:

| Command                         | What it does                                            |
| ------------------------------- | ------------------------------------------------------- |
| `screenshot [FILE]`             | Save the window as a PNG (`target/demo-screenshot.png`) |
| `click X Y [right\|double]`     | Click at pixels of the last screenshot                  |
| `move X Y`                      | Move the pointer, for hover states                      |
| `type TEXT`                     | Type into the focused field                             |
| `key [ctrl+\|shift+\|alt+]NAME` | Press a key, such as `Enter`, `Escape`, `Tab`, `ctrl+a` |
| `scroll DX DY`                  | Scroll by pixels; a positive `DY` scrolls down          |
| `wait MS`                       | Wait, for the app to load something                     |

The app takes them on 127.0.0.1, on the port after the server's (3101), and only with
the token the run wrote to `target/demo.control`. Only the demo profile listens.

## End-to-end Setup

The suite reads its connections from environment variables, never from `.env`, so it
cannot touch working data.

| Variable                 | Value                                                     |
| ------------------------ | --------------------------------------------------------- |
| `TMA_TEST_DATABASE_URL`  | A database whose name contains `test`. It is wiped first. |
| `TMA_TEST_REDIS_URL`     | A Redis database of its own, for example index `15`       |
| `TMA_TEST_S3_ENDPOINT`   | An S3-compatible endpoint (RustFS, MinIO, ...)            |
| `TMA_TEST_S3_ACCESS_KEY` | Its access key                                            |
| `TMA_TEST_S3_SECRET_KEY` | Its secret key                                            |
| `TMA_TEST_S3_BUCKET`     | A bucket for the test; created if it does not exist       |

All six are needed. Each test adds its own name to the database and bucket names, so the
tests run at the same time. The database user must be allowed to create databases.

Create the database once:

```bash
createdb tma_cloud_test
```

A local bucket for the test can run in Docker:

```bash
docker run -d --rm --name tma-test-s3 -p 9100:9000 \
  -e RUSTFS_ACCESS_KEY=tmatestkey -e RUSTFS_SECRET_KEY=tmatestsecret123 \
  rustfs/rustfs:latest /data
```

## What the Suites Cover

### Unit

- File encryption: the streaming format, ranged decryption, key wrapping, the keyring
  and its check values, sealed settings secrets
- Names and paths: the file name rule, extensions, Windows-safe names, ZIP entry names
- Listing cursors, share pages, upload sniffing, CSP hashes, rate limits, schedules
- The API client's error messages and server-sent event parsing
- Version comparison and other UI helpers

### Web and Desktop Interface

The shared interface runs without a window, once as the web app and once as the desktop
app, against an in-memory server. The tests click, type and press keys, then check what is
on screen and what the server was asked: sign-in and saved sessions, opening, selecting,
moving, sharing and deleting files, keyboard shortcuts, what each permission allows, and
the settings pages each account and app shows.

### API Client

Uploads (fields, headers, cancel, conflicts and refused files), downloads that are kept
whole or not at all, and restored sessions.

### Server End to End

The whole request path with nothing stubbed, against PostgreSQL, Redis and a bucket:

- Sign-up, sign-in, two-step verification, password changes, sessions and signing out
- Accounts kept apart, every sub-user permission, and what only the first user may do
- Bucket configuration, tested before it is saved, and the other settings
- Upload, download (decrypted), replace, folders, search, stars, move, copy, trash
- Upload size, storage and rate limits
- Share links, their expiry, the public page, and unsharing
- The document pages, passed on from a stand-in for TMA Office, and the page shown when it is not running
- Scheduled cleanups, orphan review, and the import and key rotation commands

A last test fails when a route the server registers was not answered successfully in any
other test, so a new endpoint cannot arrive untested.

### Cloud Drive

The drive's behaviour, independent of the system it runs on: creating and writing files,
empty placeholders that apps create before saving, saving the same name again,
temporary-file-then-rename saves, Word, Excel and LibreOffice saves (the document keeps
its ID and no backup or temporary file is uploaded), folders, moves, deletes, save-only
mode, and names with characters Windows does not allow. The Windows sync plan (what to
download, upload, rename or remove so a folder matches the server) is tested on its own.

To try a real drive against a running server, sign in with the `TMA_URL`, `TMA_EMAIL` and
`TMA_PASSWORD` variables and run:

```bash
cargo run -p tma-drive --example mount_test
```

It mounts the drive (Cloud Files on Windows, FUSE on Linux), then creates, saves (also the
way Word does), renames and deletes files from a second process and checks the server
after each step. On Linux,
`TMA_ADAPTER=nfs` tests the macOS NFS adapter (run as root with the NFS client installed).

## Git Hooks

Hooks live in `.githooks/`. Turn them on once per clone from the repository root:

```bash
make hooks
```

### `pre-commit`

Checks staged files only:

- `rustfmt` on staged `.rs` files
- Prettier on staged Markdown, YAML, JSON, HTML and CSS files (skipped without Node.js)
- Blocks `.env` files, conflict markers and files over 5 MB

### `commit-msg`

- Subject starts with a capital letter and is at most 72 characters
- No trailing period and no `type:` prefix on the subject
- Blank line between the subject and the body
- Body wrapped at 72 columns and at most 40 lines
- A `Signed-off-by` line (`git commit -s`)
- No `Co-authored-by` trailer naming an AI tool (Claude, Copilot, Codex, Cursor, Gemini and
  others); co-authors who are people are allowed
- No line such as "Generated with [Claude Code]", "Generated-by: Claude" or "Assisted-by: Claude"
  that credits one of these tools

### `pre-push`

When the push changes server, UI or app code, `.env.example` or `Cargo.toml`, runs
the wiki's `check-against-code.mjs` against the working tree (skipped when the wiki
checkout or Node.js is missing). It does not run `cargo xtask ci`: GitHub runs CI
after the push.

A staged file is checked on its staged content, which is what the commit contains.
Bypass a hook with `--no-verify` only when you have a reason to.

## Continuous Integration

`.github/workflows/ci.yml` runs on each push to `main` and on each pull request:

- Format (rustfmt and Prettier), house rules, Clippy and the WebAssembly build on Linux
- Unit tests and the end-to-end suite on Linux, with PostgreSQL and Redis service
  containers and a RustFS bucket
- Clippy and tests for the desktop app and Cloud Drive on Windows and macOS, since each
  system has its own drive adapter
- `shellcheck` on the install scripts and git hooks
- `cargo deny check` with `deny.toml`: licenses, and that every crate comes from crates.io

`.github/workflows/advisories.yml` looks for known vulnerabilities and yanked releases in the
RustSec advisory database, every day and when the dependencies change. It runs apart from
CI, so a new advisory does not hold up other changes.

A newer push to a pull request cancels its older run; runs on `main` always finish.

## Releases

`.github/workflows/release.yml` makes a release. Start it by pushing a `vX.Y.Z` tag, or
run it from the Actions tab: with the tag field empty it releases the version in
`Cargo.toml` and creates its tag on the commit it built. The tag must match
`Cargo.toml`, and a run without a tag stops if that version is already released.

1. The desktop installers for Windows, macOS and Linux and the Docker image are built.
   Meanwhile the release waits for the CI run that the push to `main` started on the same
   commit; a commit CI never ran on, or one it failed, is not released.
2. Only when all of them pass, the image gets its version tags (for `4.1.2`: `4.1.2`,
   `4.1`, `4` and `latest`; a pre-release such as `4.2.0-rc.1` gets only its own) and the
   GitHub release is published with the installers attached.

A failed build or check publishes nothing.

## Related Topics

- [CLI Commands](/docs/reference/cli-commands) - All commands
- [Environment Variables](/docs/reference/environment-variables) - Configuration
- [Background Workers](/docs/guides/operations/background-workers) - Jobs the tests exercise
- [Backups](/docs/guides/operations/backups) - Database backup and restore
