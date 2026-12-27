---
title: 'Updating'
description: 'Update a Docker install to a new version with update.sh.'
---

Update a Docker install to a new version with `update.sh`.

When a new version is published, **Settings** → **Updates** in the web and desktop apps shows it to the administrator, with a link to its release notes and to this page.

## Run an Update

`setup.sh` puts `update.sh` in the install directory. Run it there:

```bash
cd tma-cloud
./update.sh
```

Without a local copy, for example on an install made before `update.sh` existed:

```bash
curl -fsSL https://raw.githubusercontent.com/TMA-Cloud/TMA/main/update.sh | bash
```

The containers that change are recreated, so the app is unavailable for a short time.

## What It Does

1. **Downloads and checks the new files.** `compose.yml`, `.env.example`, `setup.sh`, `rotate.sh`, `db-backup-restore.sh`, and `update.sh` are downloaded over HTTPS only. Each script must start with `#!/usr/bin/env bash` and pass `bash -n`, and the new `compose.yml` must load with your `.env` and `compose.override.yml`. If any check fails, nothing is changed.
2. **Updates itself.** When `update.sh` changed, the new copy replaces the old one and runs the rest of the update.
3. **Backs up the database.** `pg_dump` writes `backups/pre-update-<time>.dump` before the new version runs its migrations. The dump is checked with `pg_restore --list`. If the backup fails, nothing is changed. If PostgreSQL is not running, the script warns that the database was not backed up and carries on.
4. **Replaces the files.** The old versions are copied to `.update/backup-<time>/`. See [Files You Edited](#files-you-edited).
5. **Updates `.env`.** Renamed settings get their new name, new settings are added, and the comments that came with the file are refreshed. See [New Settings](#new-settings).
6. **Pulls the new images.** The running app image is first tagged `tma-cloud/tma:pre-update-<time>`, then `docker compose pull` runs.
7. **Moves the database to a new PostgreSQL major version**, when `compose.yml` changed it. See [PostgreSQL Major Versions](#postgresql-major-versions).
8. **Restarts.** `docker compose up -d --wait` recreates the containers that changed. The script ends when the containers are healthy and prints the version that is now running.

Each file is written to a temporary name in the same directory and renamed into place, so an interrupted update leaves the old file or the new one, never half of one. Scripts are saved with mode `0700`, `.env`, `compose.yml`, and `.env.example` with `0600`.

## Files You Edited

`setup.sh` and `update.sh` record the SHA-256 hash of each file they install in `.tma-manifest`. On the next update:

| Current file                                       | Result                                                                             |
| -------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Same as the new version                            | Left as is                                                                         |
| Same as the recorded hash                          | Replaced; the old file goes to `.update/backup-<time>/`                            |
| Same as a version offered or shipped before        | Replaced, whatever hash is recorded; the old file goes to `.update/backup-<time>/` |
| Different from all of these (you edited it)        | Kept; the new version is saved as `<name>.new` with a warning                      |
| No recorded hash (install from before `update.sh`) | Replaced; the old file goes to `.update/backup-<time>/`                            |

To replace edited files as well, run `TMA_FORCE=1 ./update.sh`. The edited copies are backed up first. While an edited `compose.yml` is kept, nothing new in it applies: PostgreSQL stays on its version, and a new service such as `tma-office` is not added. Copy it from `compose.yml.new`; see [Service Missing From compose.yml](/docs/debugging/office-issues#service-missing-from-composeyml). Once a file is up to date, its `.new` copy is deleted.

Put local changes to the stack in `compose.override.yml` instead of `compose.yml`. Docker Compose merges it automatically, and updates never touch it:

```yaml
services:
  app:
    image: ghcr.io/tma-cloud/tma:<tag>
  worker:
    image: ghcr.io/tma-cloud/tma:<tag>
```

## New Settings

Settings that were renamed keep their values under the new name: `NODE_ENV` becomes `APP_ENV`, and `AUDIT_WORKER_CONCURRENCY` becomes `WORKER_CONCURRENCY`. If `.env` already sets the new name, the old line is left alone and listed as unused. A copy of `.env` from before the change is saved in `.update/backup-<time>/`.

Settings that the new `.env.example` has and `.env` lacks are added at the end of `.env` under `# Added by update.sh on <time>`, with the comment lines above each one. Existing values are not changed, so passwords and keys stay as they are. The script lists the renamed and added settings; review their values.

Settings in `.env` that the new version no longer reads are listed as safe to remove. They are not removed.

The comments in `.env` that came with TMA Cloud are replaced with the current ones, and the settings are put in the order of the new `.env.example`:

- Every setting keeps its value, character for character. The script compares them before it replaces the file.
- Comments you wrote stay, above the setting they were written for.
- Settings that `.env.example` does not have go to the end, under `# Not in .env.example`.
- The comments are left as they are when `.env` has a value over several lines, a value that uses another setting (`$NAME`), Windows line endings, or a line that is not `KEY=value`.

The previous `.env` is saved in `.update/backup-<time>/`. A copy of the current `.env.example` is kept in the install directory.

## PostgreSQL Major Versions

The `postgres` image keeps its data in the `postgres-data` volume under `/var/lib/postgresql/<major>/docker`, for example `/var/lib/postgresql/18/docker`. A new major version cannot open an older one's data, and the image refuses to start while older data is in the volume. When the new `compose.yml` runs a newer major version than the data in the volume, `update.sh` moves the data with a dump and restore:

1. Checks that the volume has free space for a second copy of the data, plus a tenth. If not, it stops and puts back `compose.yml`; the running containers are not changed. When the run is finishing an interrupted move, TMA Cloud is already stopped, so it goes back to the old PostgreSQL instead, as in [If the Move Fails](#if-the-move-fails).
2. Stops the app and the worker. TMA Cloud is offline until the move finishes.
3. Counts the rows of every table on the old PostgreSQL.
4. Dumps the database to `backups/postgres-<old>-to-<new>-<time>.dump`, with the same options as the pre-update backup, and checks the dump with `pg_restore --list`. The row counts are saved next to it as `.dump.rows`. The free space is checked again, now that the dump is written.
5. Marks the move as started with `/var/lib/postgresql/.tma-upgrade-to-<new>`, then starts the new PostgreSQL on an empty `/var/lib/postgresql/<new>/docker`, in a one-off container named `<project>-postgres-move`. The app cannot reach that container, and Docker never restarts it. The old directory is moved aside only while the new one is created, then put back unchanged.
6. Restores the dump in one transaction, then counts the rows again. Any difference stops the move.
7. Runs `ANALYZE` and stops the one-off container. Only once it has stopped does it record in `/var/lib/postgresql/<new>/.tma-upgraded` which version the data came from and remove the start mark, so the `postgres` service never runs beside it. The service then starts on the new data. If the one-off cannot be stopped, the move goes back, and nothing else is started on the data until you stop it.

The old data stays in `/var/lib/postgresql/<old>`, so the volume holds both copies until you remove the old one. Each later run of `update.sh` reminds you. Once TMA Cloud works on the new version, remove it:

```bash
docker compose run --rm --no-deps --entrypoint rm postgres -rf /var/lib/postgresql/18
```

The dump holds the database only. TMA Cloud's own database needs nothing else, but changes made to it by hand may not come across: settings set with `ALTER DATABASE` or `ALTER ROLE` are left out, and objects that name another role, such as a row security policy, make the restore fail and the move go back.

### If the Move Fails

If any step fails, or `update.sh` is stopped with Ctrl+C or `kill`, or its SSH session drops, it goes back by itself. After a dropped session, the rest of its output goes to `.update/hangup-<time>.log`. It stops the new PostgreSQL and deletes `/var/lib/postgresql/<new>` once the old data is back in place. It puts back `compose.yml` from before the update, and the app image tag the pull moved, so the app runs the image it ran before. Then it starts the stack on the old PostgreSQL. The old data was never written to, so nothing is lost. The script exits with an error and prints the path of the dump.

If `compose.yml` was not replaced by this run (for example after `TMA_NO_START=1`), the script starts the old PostgreSQL anyway and shows the lines to put in `compose.override.yml` to stay on it.

A run that ends without going back, for example after `kill -9` or a power cut, leaves the start mark. The next `./update.sh` deletes the unfinished copy and starts the move again from the old data. Until then, the `postgres` service refuses to start, whichever version it runs, so `docker compose up`, `restart` or `start`, or a restart of Docker, leaves TMA Cloud offline instead of starting it on an empty or old database. Only the move's own one-off container may start, and the next run removes one that a killed run left. The next run also takes over the lock of a run that was stopped (of two runs started at once, only one does), and skips its pre-update backup, because the move takes one.

### Go Back After a Move

To go back to the old PostgreSQL after the move finished, while `/var/lib/postgresql/<old>` is still in the volume:

1. Set the old image in `compose.override.yml`:

   ```yaml
   services:
     postgres:
       image: postgres:18-alpine
   ```

2. Start the stack:

   ```bash
   docker compose up -d
   ```

   PostgreSQL starts on the data from before the move. Everything written after the move is lost.

3. Remove the copy made by the move:

   ```bash
   docker compose run --rm --no-deps --entrypoint rm postgres -rf /var/lib/postgresql/19
   ```

To move again later, remove the `postgres` image from `compose.override.yml` and run `./update.sh`.

Once the old PostgreSQL has run again, the copy is out of date: the `postgres` service refuses to start on it, and `update.sh` stops until you remove it as in step 3.

When the volume holds data of both versions without `.tma-upgraded` or a start mark, the data was upgraded by hand. `update.sh` stops, changes no container, and puts back `compose.yml` if this run replaced it. Remove the directory without your data, usually the old one, then run `./update.sh`.

## Options

| Variable               | Effect                                                                       |
| ---------------------- | ---------------------------------------------------------------------------- |
| `TMA_DIR`              | Install directory (default: the current directory)                           |
| `TMA_REF`              | Git branch or tag to download the files from (default: `main`)               |
| `TMA_NO_START=1`       | Update the files only: no database backup, pull, PostgreSQL move, or restart |
| `TMA_SKIP_DB_BACKUP=1` | Skip the database backup                                                     |
| `TMA_NO_PULL=1`        | Use the image already on the machine, for example one built from source      |
| `TMA_FORCE=1`          | Replace files you edited too                                                 |

Example: `TMA_REF=v<tag> ./update.sh`

## Kept Backups

- The last 3 database dumps in `backups/`
- Every dump from a PostgreSQL move, `backups/postgres-<old>-to-<new>-<time>.dump`; these are not deleted
- The last 5 file backups in `.update/`
- One previous app image, `tma-cloud/tma:pre-update-<time>`

## Roll Back

Migrations only move forward, so going back to the previous image also needs the database from before the update.

1. Stop the app and the worker:

   ```bash
   docker compose stop app worker
   ```

2. Restore the dump with the backup script. It asks you to type the database name. Because the app and the worker are already stopped, it leaves them stopped:

   ```bash
   ./db-backup-restore.sh restore backups/pre-update-<time>.dump
   ```

   The dump goes into a scratch database first, so a failed restore leaves the current database as it was. See [Database Restore](/docs/guides/operations/backups#database-restore).

3. Set the previous image for `app` and `worker` in `compose.override.yml`:

   ```yaml
   services:
     app:
       image: tma-cloud/tma:pre-update-<time>
     worker:
       image: tma-cloud/tma:pre-update-<time>
   ```

4. Copy the files you need back from `.update/backup-<time>/`, then start the stack:

   ```bash
   docker compose up -d
   ```

Files uploaded after the backup are left in the bucket without a database row. Find them with [Orphan Review](/docs/guides/admin/orphan-review).

## If an Update Fails

- **A download or check fails:** Nothing was changed. Run it again later.
- **The database backup fails:** Nothing was changed. Check `docker compose logs postgres` and the free disk space.
- **The pull fails:** The files were updated, but the running containers were not changed. Run `./update.sh` again.
- **Moving the database to a new PostgreSQL fails:** TMA Cloud runs on the old PostgreSQL with its data as it was. See [If the Move Fails](#if-the-move-fails).
- **The containers do not become healthy:** The script prints the paths of the database dump, the file backup, and the previous image. Check `docker compose logs app`, then fix the cause or [roll back](#roll-back).
- **"Another update is running":** Another `update.sh` is running. A lock left by a run that was stopped is taken over by the next run; remove `.update.lock` by hand only if no update is running and the message stays.

`update.sh` does not run while `rotate.sh` is running, and the other way round, because both rewrite `.env`.

## Related Topics

- [Docker Deployment](/docs/getting-started/docker) - Install with `setup.sh`
- [Backups](/docs/guides/operations/backups) - Regular database and key backups
- [Key Rotation](/docs/guides/operations/key-rotation) - `rotate.sh`
