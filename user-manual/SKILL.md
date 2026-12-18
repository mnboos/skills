---
name: user-manual
description: >-
  Writes German user manuals (Benutzerhandbuch, Bedienungsanleitung) for tools
  the team develops, organized by Diataxis, with screenshots and short screen
  videos captured headless by a re-runnable Playwright script kept next to the
  docs. Use when asked to write, extend, or update a manual, Handbuch, or
  Anleitung for an internal or customer-facing tool, or to regenerate its
  screenshots or Bildschirmaufnahmen after the UI changed.
---

# User Manual

Write a German manual that end users can scan and follow. Capture every
screenshot and video with a script, so one command refreshes them all after a
UI change.

## Defaults

Apply these unless the user or the project says otherwise:

- **Language:** German for pages, headings, alt text, video titles, and file
  names. Keep file names ASCII: `bericht-exportieren.md`, `uebersicht.png`.
- **Spelling variant:** Detect it from the tool's UI strings and translation
  files. Swiss German (`de-CH`) uses `ss`, never `ß`. When unclear, ask.
- **Form of address:** Use the form the tool's UI already uses. If the UI never
  addresses the user, use **Sie**. Never mix forms.
- **Format and location:** Follow the existing docs setup (MkDocs, Docusaurus,
  Quarto, plain Markdown). If none exists, use Markdown in `docs/handbuch/`.
- **Capture:** headless Chromium via Playwright. Use screenshots for steps and
  add a short video only for a flow that is hard to follow from still images.
  To convert videos to MP4 or GIF, install the Homebrew formula `ffmpeg-full`
  if no ffmpeg with `libx264` is available (see [references/capture.md](references/capture.md#record-videos)).

## Workflow

1. **Inspect the tool.** Find out how to start it locally, where its UI
   strings live, which roles and permissions exist, and whether seeded test
   data or a test account is available. Read existing docs first.
2. **Plan the pages by Diataxis.** A manual is mostly Anleitungen. Add the
   other types only when readers need them.

   | Reader need | Page type | German heading style | Example |
   | --- | --- | --- | --- |
   | Learning | Tutorial | „Erste Schritte“ | Ersten Bericht erfassen |
   | Doing | Anleitung | Infinitive | Bericht exportieren |
   | Looking up | Referenz | Noun | Felder im Berichtsformular |
   | Understanding | Erklärung | „Wie … funktioniert“, „Über …“ | Wie die Freigabe funktioniert |

   Keep each page to one type. Link to another page instead of mixing types.
   Use the page templates in [references/page-templates.md](references/page-templates.md).
3. **Set up the capture script.** Copy [assets/capture.mjs](assets/capture.mjs)
   into the docs folder and add one scene per page that needs visuals. Follow
   [references/capture.md](references/capture.md) for setup, login, masking,
   video, and other tool types.
4. **Run the capture headless** and open every new image. Check that each one
   shows the right state, highlights the right control, and contains no real
   personal data. Fix the scene and rerun. Do not edit images by hand.
5. **Write the pages** using [references/german-style.md](references/german-style.md).
   Name UI elements exactly as the German UI shows them. Write each step so a
   reader can follow it without the image.
6. **Make regeneration easy.** Add one entry point for the capture, such as a
   `docs:capture` npm script or a `just` recipe, and mention it in the docs
   folder's README.
7. **Run the final check** below before you report back.

## Example

Request: „Schreib eine Anleitung, wie man einen Bericht als CSV exportiert.“

Result: the page `docs/handbuch/anleitungen/bericht-exportieren.md`, a scene
`bericht-exportieren` in `capture.mjs`, and two generated images:

```markdown
# Bericht exportieren

Exportieren Sie einen Bericht als CSV-Datei, um ihn in Excel weiterzubearbeiten.

1. Öffnen Sie **Berichte**.
2. Klicken Sie auf **Exportieren**.

   ![Seite „Berichte“ mit markierter Schaltfläche „Exportieren“](../bilder/bericht-exportieren-1-uebersicht.png)

3. Wählen Sie **Als CSV exportieren**.

   ![Menü „Exportieren“ mit markiertem Eintrag „Als CSV exportieren“](../bilder/bericht-exportieren-2-menue.png)

   Die Meldung „Export gestartet“ erscheint und Ihr Browser lädt die Datei herunter.

**Hinweis:** Der Export enthält nur die Berichte, die Sie sehen dürfen.
```

## Boundaries

- A single help page that needs no generated screenshots or videos: use the `user-docs` skill.
- Developer documentation, such as API, architecture, or contributor guides: use the `diataxis-docs` skill.
- Writing or fixing Playwright *tests*: use a Playwright skill. This skill only
  uses Playwright to produce images and videos.
- Native desktop apps that Playwright cannot drive: ask the user for a test
  environment or for manual screenshots. Do not take screenshots of the user's
  real desktop without asking.

## Final check

- [ ] Each page has one Diataxis type, a German title in the matching style, and a link from the overview page.
- [ ] Control names, steps, and results match the current UI strings.
- [ ] The spelling variant (`ss` or `ß`) and the form of address (Sie or du) stay consistent across the manual.
- [ ] Every image and video comes from the capture script, and one command regenerates them all.
- [ ] Images show only test data. Names, e-mail addresses, and tokens are masked or blurred.
- [ ] Every image has German alt text. Videos have a still-image or text alternative next to them.
- [ ] The pages render in the docs preview, including video playback, when a preview is available.
