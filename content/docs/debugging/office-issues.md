---
title: 'TMA Office Issues'
description: 'Fix documents that do not open, open view-only or do not save in the browser.'
---

Fix Word, Excel, PowerPoint and PDF files that do not open, open view-only or do not save in the browser.

## Document Not Opening

### "The document editor isn't running"

TMA Cloud cannot reach TMA Office, which serves the document pages. Files are safe and can still be downloaded, and nothing else depends on it. The app log has the warning `tma-office can't be reached` with the cause.

**Check:**

```bash
docker compose ps tma-office
docker compose logs tma-office
```

**Solutions:**

1. Start it with `docker compose up -d`, then reload the document
2. If Compose answers `no such service: tma-office`, your `compose.yml` is from before 4.0.8. See [Service Missing From compose.yml](#service-missing-from-composeyml)
3. If you run TMA Cloud without Docker Compose, start TMA Office yourself. See [Documents in the Browser](/docs/getting-started/installation#7-documents-in-the-browser)

### Service Missing From compose.yml

`update.sh` keeps a `compose.yml` you edited and saves the new one as `compose.yml.new`, so the new service is not added. Copy it from there under `services:`:

```yaml
tma-office:
  image: ghcr.io/tma-cloud/tma-office:latest
  container_name: tma-cloud-office
  restart: unless-stopped
  networks:
    - tma-cloud-network
```

The service name must be `tma-office`, on the same network as `app`: the server looks for that name on port 3200. It needs no published port, setting or volume. Then run `docker compose up -d`.

### "The editor couldn't start"

The editor draws with WebGPU or WebGL2. Turn on hardware acceleration in the browser, update it, or use another browser. Word's viewer needs neither.

### "This document can't be shown" or "This file couldn't be opened."

TMA Office cannot read the file, for example because it is damaged or is another kind of file with the wrong name. PowerPoint files with a password show this too. Download the file and open it on your computer.

### "This document has a password."

TMA Office cannot open Word files with a password. Download the file and open it on your computer.

### "You are signed out"

The session ended while the document was open. Sign in to TMA Cloud in another tab, then try again in the document's tab. Unsaved changes are still there.

## Document Opens View-only

The message that starts with "View only." gives the reason. See [When a Document Is View-only](/docs/guides/user/documents#when-a-document-is-view-only).

If it names someone who no longer has the document open, wait two minutes: an [edit lock](/docs/api/files#edit-locks) that is not renewed runs out by itself.

## Changes Not Saved

The editor shows "Not saved." with the reason. Your changes stay open in the tab until you close it.

| Reason                                                 | What happened                                                             |
| ------------------------------------------------------ | ------------------------------------------------------------------------- |
| "Someone else saved this file after you opened it"     | A newer version is in TMA Cloud, and saving over it is refused            |
| "Name is now editing this document in another window." | Your lock ran out, for example while the computer slept, and they took it |
| The storage limit or the maximum upload size           | The save is larger than the account or the server allows                  |

**Solutions:**

1. Click **Save as a new file** to keep your version beside the other one, then copy the changes across
2. Without the **Upload & create** permission, click **Download my copy** instead
3. For a storage limit, free some space and save again

## Related Topics

- [Documents in the Browser](/docs/guides/user/documents) - What opens where, AutoSave and Save As
- [Docker Issues](/docs/debugging/docker-issues) - Containers that do not start
- [Office API](/docs/api/office) - The route behind the document pages
