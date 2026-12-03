# Capture screenshots and videos

Contents:

- [Set up Playwright](#set-up-playwright)
- [Write scenes](#write-scenes)
- [Log in and use test data](#log-in-and-use-test-data)
- [Record videos](#record-videos)
- [Embed images and videos](#embed-images-and-videos)
- [Other kinds of tools](#other-kinds-of-tools)
- [Troubleshooting](#troubleshooting)

The template [../assets/capture.mjs](../assets/capture.mjs) was tested with
Playwright 1.65 in headless Chromium. It writes `bilder/*.png` and
`videos/*.webm` next to itself and overwrites the previous files with the same names.

## Set up Playwright

1. If the project already depends on `playwright` or `@playwright/test`, reuse
   that version. With only `@playwright/test`, change the template's import to
   `import { chromium } from '@playwright/test';`.
2. Otherwise add Playwright as a dev dependency of the project or of the docs
   folder: `npm install --save-dev playwright`. Then install the browser:
   `npx playwright install chromium`.
3. Copy the template to the docs folder, for example `docs/handbuch/capture.mjs`.
4. Adjust `CONTEXT_OPTIONS`:
   - `locale` and `timezoneId` to the tool's market (`de-CH` and
     `Europe/Zurich` for Switzerland).
   - `viewport` to a common laptop size. Keep it fixed so images stay comparable.
   - `colorScheme` to the theme readers see by default.
5. Start the tool and run `DOKU_BASE_URL=http://localhost:<port> node capture.mjs`.
6. Add a script entry, for example `"docs:capture": "node docs/handbuch/capture.mjs"`.

For a Python project that already uses Playwright for Python, port the template
to the same calls in snake_case instead of adding Node.

## Write scenes

Each scene is one flow, usually matching one Anleitung. A scene gets these helpers:

| Helper | Effect |
| --- | --- |
| `shot(name, options)` | Saves `bilder/<name>.png`. |
| `chapter(title, description)` | Shows a title overlay in videos. Has no effect on screenshots. |

`shot` options:

- `highlight`: locator that gets a red outline in the image only.
- `focus`: locator to crop around, with `padding` pixels of context (default 24).
- `mask`: list of locators painted over with grey in the image.
- `fullPage`: capture the whole scrollable page.

Rules for stable images:

- Use role- and label-based locators (`getByRole`, `getByLabel`) with the
  German UI text. A changed label then breaks the scene loudly instead of
  producing a wrong image.
- Wait for the state you want to show (`waitFor`, a visible heading or toast)
  before calling `shot`. Do not use fixed sleeps for screenshots.
- Name images `<page>-<step>-<state>`, for example
  `bericht-exportieren-2-menue`. Stable names let a rerun replace images in place.
- Crop with `focus` when the reader needs to find one control. Use the full
  viewport when the reader needs orientation on a page.
- Hide or freeze changing content such as clocks, counters, and random avatars
  with `mask`, or with seeded data.

## Log in and use test data

- Use a dedicated test account and a local or staging instance with seeded
  sample data. Never capture production data.
- Read credentials from environment variables. Never write them into the
  script or the docs.
- To log in once and reuse the session, write a small setup that logs in and
  calls `context.storageState({ path: '.auth/doku.json' })`. Then set
  `DOKU_STORAGE_STATE=.auth/doku.json`. Add `.auth/` to `.gitignore`.
- List selectors for personal data, such as the signed-in user's name, in
  `CONCEAL_SELECTORS`. An init script blurs them before the first frame of every
  page, so they never show in images or videos. Use `shot`'s `mask` for
  one-off areas in a single image. Blur is a safeguard, not a replacement for
  test data.

## Record videos

Set `video: true` on a scene. The template then uses `page.screencast`, which
needs a recent Playwright (tested with 1.65). On an older version, upgrade or
fall back to the `recordVideo` context option without cursor and chapters.

- `screencast.start({ path, size })` records `videos/<scene>.webm`.
- `screencast.showActions` draws an animated mouse pointer and a red box
  around each clicked element. The template hides Playwright's English action
  titles.
- `chapter()` shows a German title card, for example at the start.
- `slowMo: 150` in `chromium.launch` and a short pause at the end keep the
  video watchable.

Keep videos short (under 30 seconds) and limited to a single flow. Always pair
a video with written steps.

Playwright writes WebM (VP8), which current browsers play. Convert to MP4 or
GIF only if the docs platform needs it. Playwright's bundled ffmpeg cannot do
this, so use a system ffmpeg with `libx264`. If none is installed, install the
Homebrew formula `ffmpeg-full` and tell the user you did. `ffmpeg-full` is
keg-only, so call it by its full path:

```sh
FFMPEG="$(brew --prefix ffmpeg-full 2>/dev/null)/bin/ffmpeg"
if [ ! -x "$FFMPEG" ]; then
  if command -v ffmpeg >/dev/null && ffmpeg -hide_banner -encoders | grep -q libx264; then
    FFMPEG=ffmpeg
  elif command -v brew >/dev/null; then
    brew install ffmpeg-full
    FFMPEG="$(brew --prefix ffmpeg-full)/bin/ffmpeg"
  else
    echo "ffmpeg mit libx264 fehlt." >&2
    exit 1
  fi
fi

"$FFMPEG" -y -i videos/ablauf.webm -c:v libx264 -pix_fmt yuv420p -movflags +faststart videos/ablauf.mp4
"$FFMPEG" -y -i videos/ablauf.webm -vf "fps=12,scale=960:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse" videos/ablauf.gif
```

Without Homebrew, install ffmpeg with the system's package manager instead,
for example `sudo apt install ffmpeg` or `winget install Gyan.FFmpeg`. Ask the
user before using `sudo`.

## Embed images and videos

- Markdown image: `![Seite „Berichte“ mit markierter Schaltfläche „Exportieren“](bilder/bericht-exportieren-1-uebersicht.png)`.
- Video in Markdown-based sites that allow HTML (MkDocs, Docusaurus, VitePress):

  ```html
  <video src="videos/bericht-exportieren-video.webm" controls muted playsinline width="800"></video>
  ```

- Quarto: `{{< video videos/bericht-exportieren-video.webm >}}`.
- Check the docs preview. Some renderers drop raw HTML or need assets in a
  `static/` or `public/` folder.

Images are captured at `deviceScaleFactor: 2`. Set a display width (`width="800"`
or the renderer's image size syntax) if they render too large.

## Other kinds of tools

- **Command-line tools:** show commands and output as text in code blocks, not
  as images. Generate the output by running the command, so it is current.
  Use a terminal recorder (VHS, asciinema) only if it is installed and the user
  wants animation.
- **Electron apps:** use Playwright's `_electron.launch` instead of
  `chromium.launch`. Headless mode depends on the app.
- **Mobile and watch apps:** use the emulator's or simulator's screenshot
  command, for example `adb exec-out screencap -p > bild.png` for Android.
  Script it the same way so images can be regenerated.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `Executable doesn't exist` | Run `npx playwright install chromium`. |
| Image shows a loading spinner | Wait for the final content (`getByRole(...).waitFor()`) before `shot`. |
| `Ausschnitt ist nicht sichtbar` | The `focus` element is hidden or detached. Open the view that shows it first. |
| Video is empty or 0 bytes | The scene threw before `screencast.stop()`. Fix the error shown in the console. |
| UI is English in images | The app ignores `locale`. Set its language setting or a language cookie in the scene. |
