---
title: 'Error Handling'
description: 'The shape of API error responses and the status codes the server uses.'
---

The shape of API error responses and the status codes the server uses.

## Error Response Format

Every error response has a `message`. Some also have an `error` code; see [Error Codes](/docs/reference/error-codes).

```json
{
  "message": "Error description"
}
```

### Validation Errors

Validation errors (HTTP status `422`) carry a `details` array that names the field that failed and why. The server stops at the first field that fails, so the array has one entry.

**Format:**

```json
{
  "message": "Validation failed",
  "details": [{ "field_name": "Specific error message for the field." }]
}
```

**Example:**

```json
{
  "message": "Validation failed",
  "details": [{ "email": "Invalid email format" }]
}
```

## Common HTTP Status Codes

- `400 Bad Request`: The request cannot be carried out as sent, for example an invalid ID or a file name that is not allowed.
- `401 Unauthorized`: Authentication is required and has failed or has not been provided.
- `403 Forbidden`: The authenticated user does not have permission to perform the action, or a state-changing request arrived without the `X-Requested-With: XMLHttpRequest` CSRF header (see [API Overview](/docs/api/overview#csrf-header)).
- `404 Not Found`: The requested resource could not be found.
- `409 Conflict`: The resource already exists, for example a sub-user email already in use, or someone else holds the file's edit lock.
- `410 Gone`: The share link has expired.
- `413 Payload Too Large`: The file is larger than the maximum upload size, or the upload would take the account past its storage limit (`STORAGE_LIMIT_EXCEEDED`).
- `422 Unprocessable Entity`: A field is missing or not allowed, or the body is not valid JSON (then the field in `details` is `body`).
- `429 Too Many Requests`: A rate limit was reached. See [Rate Limits](/docs/reference/rate-limits).
- `500 Internal Server Error`: An unexpected condition was encountered on the server.
- `503 Service Unavailable`: The server is not ready to handle the request. File content requests return `503` with `STORAGE_NOT_CONFIGURED` until a bucket is saved in **Settings** → **Storage**. A request whose background job cannot be queued returns `503` with `JOB_NOT_QUEUED`; no work was started, so send it again.

### Desktop-Only Instances

When an instance is configured for desktop app access only, browser requests to main app routes return `403 Forbidden` with:

```json
{
  "message": "This instance is configured for desktop app access only.",
  "error": "DESKTOP_ONLY_ACCESS"
}
```

Share links (`/s/*`), `/health`, `/metrics`, `/api/onlyoffice/file/*`, `/api/onlyoffice/callback` and `/api/onlyoffice/open/*` are not affected. The Document Server calls the first two OnlyOffice endpoints and a browser opens the third from a one-minute link; neither sends the desktop header.

## Handling Errors

- Branch on the HTTP status, and on `error` where one is sent.
- Show `message` to the user; it is written for people.
- For `422`, show the entry in `details` next to its field.

## Related Topics

- [API Overview](/docs/api/overview) - General API structure and formats.
- [Debugging](/docs/debugging/common-errors) - Troubleshooting common errors.
