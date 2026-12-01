// Erzeugt alle Screenshots und Videos des Handbuchs neu.
//
// Aufruf:  node capture.mjs            alle Szenen
//          node capture.mjs export     nur Szenen, deren Name "export" enthält
//
// Umgebung: DOKU_BASE_URL (Standard http://localhost:5173), optional
// DOKU_STORAGE_STATE (Pfad zu einer Playwright-Login-Datei eines Testkontos).
// Die Szenen unten sind Beispiele: Ersetzen Sie sie durch die Abläufe des Tools.

import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const IMAGE_DIR = path.join(HERE, 'bilder');
const VIDEO_DIR = path.join(HERE, 'videos');
const VIEWPORT = { width: 1280, height: 800 };

const CONTEXT_OPTIONS = {
  baseURL: process.env.DOKU_BASE_URL ?? 'http://localhost:5173',
  viewport: VIEWPORT,
  deviceScaleFactor: 2,
  locale: 'de-DE', // de-CH für Schweizer Tools
  timezoneId: 'Europe/Berlin', // Europe/Zurich für Schweizer Tools
  colorScheme: 'light',
  reducedMotion: 'reduce',
  storageState: process.env.DOKU_STORAGE_STATE || undefined,
};

// CSS-Selektoren für persönliche Daten. Sie werden ab dem ersten Bild jeder
// Seite unscharf dargestellt, in Screenshots und in Videos.
const CONCEAL_SELECTORS = ['[data-testid="benutzername"]'];

const HIGHLIGHT_ATTR = 'data-doku-markierung';
const HIGHLIGHT_STYLE = `[${HIGHLIGHT_ATTR}] {
  outline: 3px solid #d0021b !important;
  outline-offset: 3px !important;
}`;

// ---------------------------------------------------------------------------
// Szenen: eine Szene pro Anleitung. `video: true` nimmt zusätzlich ein Video auf.
// ---------------------------------------------------------------------------

const scenes = [
  {
    name: 'bericht-exportieren',
    async run({ page, shot }) {
      await page.goto('/');
      await page.getByRole('heading', { name: 'Berichte' }).waitFor();
      await shot('bericht-exportieren-1-uebersicht', {
        highlight: page.getByRole('button', { name: 'Exportieren' }),
      });

      await page.getByRole('button', { name: 'Exportieren' }).click();
      const menu = page.getByRole('menu');
      await menu.waitFor();
      await shot('bericht-exportieren-2-menue', {
        focus: menu,
        highlight: page.getByRole('menuitem', { name: 'Als CSV exportieren' }),
      });
    },
  },
  {
    name: 'bericht-exportieren-video',
    video: true,
    async run({ page, chapter }) {
      await page.goto('/');
      await page.getByRole('heading', { name: 'Berichte' }).waitFor();
      await chapter('Bericht exportieren', 'Bericht als CSV-Datei speichern');
      await page.getByRole('button', { name: 'Exportieren' }).click();
      await page.getByRole('menuitem', { name: 'Als CSV exportieren' }).click();
      await page.getByText('Export gestartet').waitFor();
    },
  },
];

// ---------------------------------------------------------------------------
// Hilfsfunktionen: normalerweise keine Änderungen nötig.
// ---------------------------------------------------------------------------

async function concealPersonalData(context) {
  if (CONCEAL_SELECTORS.length === 0) return;
  const css = `${CONCEAL_SELECTORS.join(', ')} { filter: blur(8px) !important; }`;
  // Init-Skripte laufen, bevor <html> existiert: Stil anhängen, sobald es da ist.
  await context.addInitScript((rule) => {
    const addStyle = () => {
      const style = document.createElement('style');
      style.textContent = rule;
      document.documentElement.append(style);
    };
    if (document.documentElement) return addStyle();
    new MutationObserver((_, observer) => {
      if (!document.documentElement) return;
      observer.disconnect();
      addStyle();
    }).observe(document, { childList: true });
  }, css);
}

function makeShot(page) {
  return async function shot(name, { focus, padding = 24, highlight, mask = [], fullPage = false } = {}) {
    const file = path.join(IMAGE_DIR, `${name}.png`);
    let clip;
    if (focus) {
      await focus.scrollIntoViewIfNeeded();
      const box = await focus.boundingBox();
      if (!box) throw new Error(`Bild ${name}: Ausschnitt ist nicht sichtbar.`);
      const left = Math.max(0, box.x - padding);
      const top = Math.max(0, box.y - padding);
      const right = Math.min(VIEWPORT.width, box.x + box.width + padding);
      const bottom = Math.min(VIEWPORT.height, box.y + box.height + padding);
      clip = { x: left, y: top, width: right - left, height: bottom - top };
    }
    if (highlight) await highlight.evaluate((el, attr) => el.setAttribute(attr, ''), HIGHLIGHT_ATTR);
    try {
      await page.screenshot({
        path: file,
        clip,
        fullPage,
        mask,
        maskColor: '#c8c8c8',
        animations: 'disabled',
        caret: 'hide',
        style: HIGHLIGHT_STYLE,
      });
    } finally {
      if (highlight) await highlight.evaluate((el, attr) => el.removeAttribute(attr), HIGHLIGHT_ATTR);
    }
    console.log(`Bild:  ${path.relative(HERE, file)}`);
  };
}

async function runScene(browser, scene) {
  const context = await browser.newContext(CONTEXT_OPTIONS);
  await concealPersonalData(context);
  const page = await context.newPage();
  const file = path.join(VIDEO_DIR, `${scene.name}.webm`);
  try {
    if (scene.video) {
      await page.screencast.start({ path: file, size: VIEWPORT });
      await page.screencast.showActions({
        duration: 900,
        style: {
          highlight: 'outline: 3px solid #d0021b; border-radius: 4px',
          title: 'display: none', // keine englischen Aktionstitel im Video
        },
      });
    }
    const chapter = (title, description) =>
      scene.video ? page.screencast.showChapter(title, { description, duration: 2500 }) : Promise.resolve();
    await scene.run({ page, shot: makeShot(page), chapter });
    if (scene.video) {
      await page.waitForTimeout(1500); // Endzustand kurz zeigen
      await page.screencast.stop();
      console.log(`Video: ${path.relative(HERE, file)}`);
    }
  } finally {
    await context.close();
  }
}

async function main() {
  const filter = process.argv[2] ?? '';
  const selected = scenes.filter((scene) => scene.name.includes(filter));
  if (selected.length === 0) throw new Error(`Keine Szene enthält "${filter}".`);

  await mkdir(IMAGE_DIR, { recursive: true });
  await mkdir(VIDEO_DIR, { recursive: true });
  const browser = await chromium.launch({ headless: true, slowMo: 150 });
  try {
    for (const scene of selected) await runScene(browser, scene);
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
