---
title: 'Documents in the Browser'
description: 'View and edit Word, Excel, PowerPoint and PDF files in the browser with TMA Office.'
---

View and edit Word, Excel, PowerPoint and PDF files in the browser with TMA Office, the document editor that runs beside TMA Cloud.

## What Opens Where

Opening a document in the web app opens it in a new tab. Opening needs the **Download** permission, and editing also needs **Modify**.

| Kind       | Opens for editing                  | Opens for viewing                                 |
| ---------- | ---------------------------------- | ------------------------------------------------- |
| Word       | `.docx`, `.docm`, `.dotx`, `.dotm` | `.doc`, `.dot`                                    |
| Excel      | `.xlsx`, `.xlsm`, `.xltx`, `.xltm` | `.xls`, `.xlt`, `.xlsb`, `.ods`, `.csv`, `.tsv`   |
| PowerPoint | `.pptx`, `.potx`, `.ppsx`          | `.ppt`, `.pps`, `.pot`, `.pptm`, `.potm`, `.ppsm` |
| PDF        | `.pdf`                             |                                                   |

A file you cannot edit opens for viewing and says why. See [When a Document Is View-only](#when-a-document-is-view-only).

Older Excel files show their cells but not their charts, pictures or comments, and `.ods` files show only their values. A line above the sheet says so. A copy saved from an `.ods` file has the results of its formulas, not the formulas.

`.odt` and `.odp` files do not open in the browser. Download them, or open them in the desktop app.

Excel and PDF files with a password ask for it. The Excel file then opens for viewing only. Word and PowerPoint files with a password do not open; download them, or open them in the desktop app.

The desktop app opens every file in the computer's own app, such as Word, and uploads each save. See [Desktop App](/docs/getting-started/desktop-app#open-files-in-desktop-apps).

The first document takes longer to open, because the browser downloads the editor and shows how much has arrived. Later documents use the copy the browser kept.

The editors need a browser with WebGPU or WebGL2. Word's viewer does not.

They follow the light or dark theme chosen in the web app.

## Edit a Document

1. Open the document in the web app
2. Change it in the editor, in its own tab
3. Close the tab when the changes are saved

While you have it open, others see that you are editing it and get it read-only. Each tab counts on its own: the same document in a second tab opens for viewing. See [Edit Locks](/docs/api/files#edit-locks).

### AutoSave

With **AutoSave** on, the Word, Excel and PowerPoint editors save to TMA Cloud by themselves:

- Three seconds after you stop typing, and at most every 30 seconds
- At the first short pause, once you have typed for two minutes
- At once when you switch to another tab or window that hides this one

Turn **AutoSave** off to save only when you choose to. The browser remembers the choice. If you close the tab with unsaved changes, the browser asks first.

When TMA Cloud cannot be reached, the editor tries again later. When TMA Cloud refuses a save, AutoSave stops until you save yourself. See [Changes Not Saved](/docs/debugging/office-issues#changes-not-saved).

PDFs have no AutoSave. Save one with **Ctrl+S**.

### Save As

**Save As** asks for a name and stores a new file beside the open one. The editor goes on with the new file. **Download instead** saves the copy to your computer, under the name you typed.

Without the **Upload & create** permission, the copy is downloaded and the document in TMA Cloud stays as it is.

Renaming the document in the editor renames the file in TMA Cloud.

### Print

Printing opens the browser's print dialog. Some browsers, such as Firefox, may not open it from the editor. Then a message offers **Open the PDF**: click it and print from there.

### PDF Files

In a PDF you can add notes and comments, fill in forms, sign, change text, and move, add or remove pages.

**Recognize Text** makes the text of scanned pages searchable. It runs in your browser, so a file with many pages takes a while. Keep the tab open until it is done.

A signature with an RSA certificate cannot be made in the browser. One with a P-256 certificate can.

### Spelling

In Word documents, spelling is checked in the language each part of the text is marked with:

| Languages                                                                 | When they load                   |
| ------------------------------------------------------------------------- | -------------------------------- |
| English (US, UK, Canada, Australia), French, Dutch, Portuguese (Portugal) | Built into the editor            |
| Spanish, Portuguese (Brazil), Polish, Russian, Turkish, Croatian          | When a document has text in them |

Text in any other language, such as German or Italian, is not checked, and the status bar says so.

## When a Document Is View-only

A message starts with "View only." and gives the reason:

| Reason                                                         | What it means                                                                        |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| "You don't have permission to edit files."                     | Your login lacks **Modify**. The account owner can grant it                          |
| "Name is editing this document in another window."             | Someone holds the document, or you do in another tab, app or computer                |
| "This document uses something the editor can't save yet."      | The editor cannot write this document                                                |
| "Editing would remove a table and a field from this document." | Saving would lose the parts it names, so the document stays as it is                 |
| "This kind of file can be read here, but not written."         | The editor opens this kind of Excel or PowerPoint file but cannot save it            |
| "Editing would remove its macros."                             | A PowerPoint file with macros, which the editor cannot keep                          |
| "This file can't be edited here."                              | The editor cannot read the file, for example because it is damaged or has a password |

Word documents show the reason in a line above the text. The other editors show it when the file opens and again when you try to change something, and take the change back.

Before you can type, the Word, Excel and PowerPoint editors save the file once in memory and compare the result with the original: text, cell values, formulas, formatting inside a cell, slides, tables, pictures, charts, comments, links, embedded files, macros, workbook protection, a password against changes and digital signatures, among others. If something would be lost, the file opens for viewing, and you can edit it in its own app through the [desktop app](/docs/getting-started/desktop-app).

They also compare looks and settings that the editors cannot keep:

- **Word**: patterned shading, page borders, text effects, effects on pictures, diagonal lines in tables, and tracked table rows
- **Excel**: the fill and text color of shapes, cropped, turned or recolored pictures, filters by date, automatic data bars, gridline colors, the names that tie macros to a sheet, saved sheet views, Python code, the data of add-ins, and the history of a shared workbook
- **PowerPoint**: locks on shapes, effects on tables, the timing of some animations, a custom ribbon, and the data of add-ins
- **All three**: the status of the file, when someone filled it in. In Excel and PowerPoint also the manager and the hyperlink base, and in Excel the categories

Other things are lost without a message, because the document looks the same:

- **Word**: the tips of links, and the tie of a color or font to the theme. The color and font themselves stay
- **Excel**: which column a list was last sorted by, the choice to ignore an error check, and the file's own note of when it was made and who changed it last. The rows keep their order
- **PowerPoint**: the setting that removes personal details when PowerPoint saves the file

## View a Word Document

Word documents have a viewer of their own, which cannot change the file. In it you can:

- Zoom in and out, or fit the page to the window
- Find text with **Find** or **Ctrl+F**
- Select and copy text
- **Download** the document
- Switch to **Edit**, when you may edit it and nobody else has it open

## Fonts and Privacy

Everything the editor uses comes from your own server. Fonts for writing systems such as Arabic, Hebrew, Hindi, Chinese, Japanese and Korean, and the spelling lists above, are fetched from it only when a document needs them. Emoji are drawn in colour, with Google's Noto pictures.

Calibri, Cambria, Arial, Times New Roman and Courier New are not free to hand out. Text in them is drawn with fonts of the same letter widths, so lines break where they do in Office.

The document itself is opened and drawn in your browser, and is sent only to your TMA Cloud server.

## Related Topics

- [Upload Files](/docs/guides/user/upload-files) - Upload, download and open files
- [Desktop App](/docs/getting-started/desktop-app) - Edit any file in the apps on your computer
- [TMA Office Issues](/docs/debugging/office-issues) - Documents that do not open or save
