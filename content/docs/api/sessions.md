---
title: 'Sessions API'
description: 'Session management endpoints for TMA Cloud.'
---

Session management endpoints for TMA Cloud.

A session ends at once when it is revoked, or when its user signs out everywhere or changes the password. A daily background job (04:20 UTC) then removes the rows of those sessions and of sessions unused for longer than the idle timeout.

## Get Sessions

### GET `/api/sessions`

Get all active sessions for the authenticated user.

Pass `refreshIp=true` to save the address of this request as the current session's before listing. The Settings **Refresh** button uses this option.

**Response:**

```json
{
  "sessions": [
    {
      "id": "session_123",
      "user_id": "user_123",
      "token_version": 1,
      "user_agent": "Mozilla/5.0...",
      "ip_address": "192.168.1.1",
      "created_at": "2024-01-01T00:00:00Z",
      "last_activity": "2024-01-01T12:00:00Z",
      "is_online": true,
      "isCurrent": true
    }
  ]
}
```

- `ip_address` is the latest address observed for the session. A recent heartbeat takes precedence over the stored session address.
- `is_online` is `true` only when the server received a heartbeat for that session in the last three minutes.
- While signed in, the web app sends `POST /api/sessions/heartbeat` every two minutes and the desktop app sends `POST /api/user/client-heartbeat` every minute. A page that closes or navigates away, and a desktop app that quits, sends `POST /api/sessions/offline`, so it shows as offline at once; one that stops without sending it (a crash, lost network) shows as offline once its last heartbeat is three minutes old. A page restored with the browser's Back button sends a heartbeat straight away.
- When the server refuses a heartbeat with `401` because the session ended elsewhere (signed out everywhere, revoked, or a password change), the web and desktop apps return to the sign-in page and show "Your session ended. Sign in again."
- `isCurrent` marks the session used for the request.

## Session Presence

### POST `/api/sessions/heartbeat`

Record or refresh the current browser session's presence, IP, and last activity.

**Response:**

```json
{
  "ok": true
}
```

### POST `/api/sessions/offline`

Remove the current session's presence heartbeat without revoking the session. The web app sends it when its page closes or navigates away, and the desktop app when it quits.

**Response:**

```json
{
  "ok": true
}
```

## Revoke Session

### DELETE `/api/sessions/:sessionId`

Revoke a specific session.

When a session is revoked, its matching presence entries are removed from `client_heartbeats`.

**Response:**

```json
{
  "message": "Session revoked successfully"
}
```

**Errors:** `404 Session not found` when the ID is not one of the user's sessions.

## Revoke Other Sessions

### POST `/api/sessions/revoke-others`

Revoke all other active sessions except the current one.

This also removes other presence entries for the same user.

**Response:**

```json
{
  "message": "Other sessions revoked successfully",
  "deletedCount": 3
}
```

## Related Topics

- [Authentication](/docs/api/authentication) - Authentication endpoints
- [Authentication Concepts](/docs/concepts/authentication) - Authentication overview
