---
title: 'Word Documents'
description: 'View and edit Word documents in the browser with TMA Office.'
---

View and edit Word documents in the browser with TMA Office, the document editor that runs beside TMA Cloud.

## What Opens Where

Opening a document in the web app opens it in a new tab. Opening needs the **Download** permission, and editing also needs **Modify**.

| File                                    | In the browser                                | In the desktop app          |
| --------------------------------------- | --------------------------------------------- | --------------------------- |
| `.docx`, `.docm`, `.dotx`, `.dotm`      | Opens for editing, or for viewing (see below) | Opens in the computer's app |
| `.doc`, `.dot`                          | Opens for viewing                             | Opens in the computer's app |
| Excel, PowerPoint, OpenDocument and PDF | No page; use **Download**                     | Opens in the computer's app |

The desktop app opens every file in the computer's own app, such as Word, and uploads each save. See [Desktop App](/docs/getting-started/desktop-app#open-files-in-desktop-apps).

The first document takes longer to open, because the browser downloads the editor and shows how much has arrived. Later documents use the copy the browser kept.

The editor needs a browser with WebGPU or WebGL2. The viewer does not.

Both follow the light or dark theme chosen in the web app.

## Edit a Document

1. Open the document in the web app
2. Change it in the editor, in its own tab
3. Close the tab when the changes are saved

While you have it open, others see that you are editing it and get it read-only. Each tab counts on its own: the same document in a second tab opens for viewing. See [Edit Locks](/docs/api/files#edit-locks).

### AutoSave

With **AutoSave** on, the editor saves to TMA Cloud by itself:

- Three seconds after you stop typing, and at most every 30 seconds
- At the first short pause, once you have typed for two minutes
- At once when you switch to another tab or window that hides this one

Turn **AutoSave** off to save only when you choose to. The browser remembers the choice. If you close the tab with unsaved changes, the browser asks first.

When TMA Cloud cannot be reached, the editor tries again later. When TMA Cloud refuses a save, AutoSave stops until you save yourself. See [Changes Not Saved](/docs/debugging/office-issues#changes-not-saved).

### Save As

**Save As** asks for a name and stores a new file beside the open one. The editor goes on with the new file. **Download instead** saves the copy to your computer.

Without the **Upload & create** permission, the copy is downloaded and the document in TMA Cloud stays as it is.

Renaming the document in the editor renames the file in TMA Cloud.

### Spelling

Spelling is checked in the language each part of the text is marked with:

| Languages                                                                 | When they load                   |
| ------------------------------------------------------------------------- | -------------------------------- |
| English (US, UK, Canada, Australia), French, Dutch, Portuguese (Portugal) | Built into the editor            |
| Spanish, Portuguese (Brazil), Polish, Russian, Turkish, Croatian          | When a document has text in them |

Text in any other language, such as German or Italian, is not checked, and the status bar says so.

## When a Document Is View-only

A line above the document starts with "View only." and gives the reason:

| Reason                                                         | What it means                                                                        |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| "You don't have permission to edit files."                     | Your login lacks **Modify**. The account owner can grant it                          |
| "Name is editing this document in another window."             | Someone holds the document, or you do in another tab, app or computer                |
| "This document uses something the editor can't save yet."      | The editor cannot write this document                                                |
| "Editing would remove a table and a field from this document." | Saving would lose the parts it names, so the document stays as it is                 |
| "This file can't be edited here."                              | The editor cannot read the file, for example because it is damaged or has a password |

Before you can type, the editor saves the document once in memory and compares the result with the original. It checks text, tables, drawings, pictures, fields, equations, footnotes, comments, links, charts, embedded files and macros. If something would be lost, the document opens for viewing, and you can edit it in Word through the [desktop app](/docs/getting-started/desktop-app).

## View a Document

The viewer cannot change the file. In it you can:

- Zoom in and out, or fit the page to the window
- Find text with **Find** or **Ctrl+F**
- Select and copy text
- **Download** the document
- Switch to **Edit**, when you may edit it and nobody else has it open

## Fonts and Privacy

Everything the editor uses comes from your own server. Fonts for writing systems such as Arabic, Hebrew, Hindi, Chinese, Japanese and Korean, and the spelling lists above, are fetched from it only when a document needs them. Emoji are drawn in black and white.

The document itself is opened and drawn in your browser, and is sent only to your TMA Cloud server.

## Related Topics

- [Upload Files](/docs/guides/user/upload-files) - Upload, download and open files
- [Desktop App](/docs/getting-started/desktop-app) - Edit any file in the apps on your computer
- [TMA Office Issues](/docs/debugging/office-issues) - Documents that do not open or save
