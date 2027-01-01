---
title: 'Share Files'
description: 'Create shareable links for files and folders in TMA Cloud.'
---

Create shareable links for files and folders in TMA Cloud.

## Creating Share Links

### Single File Share

1. Right-click on a file
2. Select **Share**
3. Choose an expiry option (7 days, 30 days, or no expiration)
4. Click **Copy** at the end of the link. It turns green and says **Copied**, and a **Link copied** notice appears

### Folder Share

1. Right-click on a folder
2. Select **Share**
3. Choose an expiry option
4. Everything in the folder, including subfolders, is reachable through the link

Anything you add to the folder later by upload, new folder, copy, move, or restore is
included in the share automatically, including items in subfolders.

The exception is a file or folder inside the shared folder that is not part of its share. It stays
off the link when you move it within the shared folder or restore it from Trash, and what you add
to such a folder is not included either.

An item you move out of the shared folder is no longer reachable through the
folder's link.

If something inside a shared folder is not part of its share (for example it was
unshared on its own), right-click it → **Link to folder share** to add it back to
the folder's link. No new link is made.

### Bulk Share

1. Select multiple files/folders
2. Click **Share** in the toolbar
3. Choose an expiry option
4. A share link is created for each selected item

If some of the items already have a link, the dialog lists each item with its link and how long it lasts. Click **Share the other item** (or **Share the other 3 items**) to share the rest; the existing links keep their expiry.

## Share Link Expiry

### Expiry Options

When sharing, you choose one of:

- **7 days** (default) - link expires after 7 days
- **30 days** - link expires after 30 days
- **No expiration** - link stays active until manually revoked

To change the expiry of an active link, stop sharing the item and share it again. That makes a new link; the old one stops working.

### Expired Links

- Items whose link has expired stay in the **Shared** section, without the link icon, until the cleanup below. To renew the link, open **Share** on the item, choose an expiry and click **Share again**. The address stays the same, and items you took off the link stay off it
- Anyone visiting an expired link sees a "Link expired" page
- A background job removes expired share links every Sunday at 06:10 UTC

## Share Link Management

### Viewing Shares

- Go to **"Shared"** section
- Items with an active link have a link icon beside their name. Point at it to see when the item was shared and how long the link lasts

The **Share** dialog of a shared item says how long its link has left, for example "27 days, 19 hours remaining". With several items selected, it says so for each one. Open **Get Info** on a shared file or folder to see how much time remains. A link with no expiration shows **Never expires**.

### Copying Links

- Right-click a shared item → **Copy link** (with several selected, every shared item's link is copied, one per line). An item shared only through its folder has no link of its own to copy
- Or open **Share** on it and use **Copy** at the end of its link

A shared item shows a link icon beside its name, in the list and on grid tiles. Hover the icon to see when it was shared and how long the link lasts. Once a link expires the icon goes away.

### Revoking Shares

- Open **Share** on the item and click **Stop sharing**, at the bottom left, away from **Done**
- The link stops working at once

Moving a shared item to trash also stops the link from serving it. Unlike unsharing, the link is kept, so restoring the item makes it reachable again.

## Share Link Features

### Public Access

- No authentication required
- Accessible to anyone with link
- Read-only access

### Custom Domain

- Optional custom share domain
- Isolated from main application
- Configure in **Settings** → **Administration** → **Network** → **Share link address** (first user only)

## Accessing Shared Files

### Via Share Link

1. Click the share link (or paste it in the browser)
2. For a folder, browse the contents; open subfolders to move into them, and use the breadcrumb to go back
3. For a single file, use the download button on the page

### Download Options

- **Single File:** Landing page with a download button
- **File in a folder:** Click the file to download it
- **Folder:** Open subfolders to browse; use **Download all** to zip the current folder

## Security Considerations

- Share links are public (no authentication)
- Use an expiry for sensitive files
- Stop sharing when the link is no longer needed

## Related Topics

- [Sharing Model](/docs/concepts/sharing-model) - How sharing works
- [API: Sharing](/docs/api/sharing) - API endpoints
- [Security Model](/docs/concepts/security-model) - How share links are protected
