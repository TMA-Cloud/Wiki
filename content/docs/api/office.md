---
title: 'Office API'
description: 'The route that serves the TMA Office document pages.'
---

The route that serves the TMA Office document pages.

## Document Pages

### GET `/office/:path`

Get a page or file of TMA Office. The server passes the request on to the `tma-office` container, so the pages are part of the app's own site. The path is outside `/api`.

| Path                            | What it is                                                |
| ------------------------------- | --------------------------------------------------------- |
| `/office/word/edit/?file=<id>`  | The editor for `.docx`, `.docm`, `.dotx` and `.dotm`      |
| `/office/word/view/?file=<id>`  | The viewer, for these and for `.doc` and `.dot`           |
| `/office/excel/?file=<id>`      | Workbooks, for editing or viewing                         |
| `/office/powerpoint/?file=<id>` | Presentations, for editing or viewing                     |
| `/office/pdf/?file=<id>`        | PDFs, for editing or viewing                              |
| `/office/pdf/models/`           | What recognizing the text of scanned pages needs          |
| `/office/fonts/`                | Fonts a document's text needs                             |
| `/office/dictionaries/`         | Spelling lists for the languages a document is written in |

**Authentication:** None for the pages, which are the same for everyone and hold no file. They load and save documents through the [Files API](/docs/api/files) with the session cookie of the person who opened them, so its permissions, [edit locks](/docs/api/files#edit-locks) and limits apply.

**What is passed on:** The path, the query and the headers `Accept`, `Accept-Encoding`, `If-None-Match`, `If-Modified-Since` and `Range`. Cookies are never sent to the container.

**Rate limiting:** None on this route. The file requests the pages make count toward the [General API Limiter](/docs/reference/rate-limits#general-api-limiter).

**Access:** Refused in [desktop-app-only mode](/docs/api/errors#desktop-only-instances) and on the [share domain](/docs/guides/admin/share-base-url), like the rest of the app.

**Errors:**

- `502` - The container's answer cannot be passed on
- `503` - The container cannot be reached. A browser gets a page that says how to start it; other clients get `{ "message": "tma-office is not running" }`

## File Requests

What the pages call:

| Action            | Request                                                                                    | Audit event                |
| ----------------- | ------------------------------------------------------------------------------------------ | -------------------------- |
| Open              | [`GET /api/files/:id/info`](/docs/api/files#get-apifilesidinfo), then the download         | `file.download`            |
| Hold the document | [`POST /api/files/:id/lock`](/docs/api/files#post-apifilesidlock)                          | `file.lock`, `file.unlock` |
| Save              | [`POST /api/files/:id/replace`](/docs/api/files#post-apifilesidreplace) with `baseVersion` | `file.update`              |
| Rename            | [`POST /api/files/rename`](/docs/api/files#post-apifilesrename)                            | `file.rename`              |
| Save As           | [`POST /api/files/upload`](/docs/api/files#post-apifilesupload)                            | `file.upload`              |

## Related Topics

- [Files](/docs/api/files) - Downloads, replacements and edit locks
- [Documents in the Browser](/docs/guides/user/documents) - What opens where
- [TMA Office Issues](/docs/debugging/office-issues) - Documents that do not open or save
