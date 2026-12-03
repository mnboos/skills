# German style for manuals

Write plain, friendly German that a new user understands on first reading.

## Sentences and words

- Keep sentences short, around 15 words. Use one statement per sentence.
- Use active voice and address the reader directly.
  - Sie: „Klicken Sie auf **Speichern**.“
  - du: „Klicke auf **Speichern**.“
  - Avoid: „Der Button **Speichern** ist anzuklicken.“
- Prefer verbs to nouns ending in -ung: „Bericht freigeben“ instead of
  „Durchführung der Freigabe des Berichts“.
- Use common German words when the UI does not prescribe a term: „Einstellungen“
  not „Settings“, „herunterladen“ not „downloaden“. If the UI uses an English
  term, use that term consistently.
- Leave out filler words: „einfach“, „nur“, „natürlich“, „selbstverständlich“, „bitte beachten Sie“.
- Explain a technical term once, the first time it appears, in plain words.
- Follow the project's gender-inclusive language rules. If there are none, use
  neutral forms such as „Mitarbeitende“ or „alle Personen mit Zugriff“, and
  avoid gender symbols.

## Steps

- Put the goal in the step's lead clause and the action at the end: „Um den
  Bericht freizugeben, klicken Sie auf **Freigeben**.“ Use this only when the
  goal is not obvious.
- Use one action per step and a numbered list for order.
- State the visible result when it helps: „Das Fenster **Export** öffnet sich.“
- Put a warning before the step it concerns.
- Show a menu path with arrows: **Einstellungen → Konto → Passwort ändern**.

## UI elements and formatting

- Write UI labels in **bold**, exactly as the German UI shows them, including
  capitalization. Do not put them in quotation marks.
- Use `Code` for input values, file names, paths, and commands.
- Use callouts sparingly: **Hinweis:** for useful extra information,
  **Achtung:** for a risk of data loss or errors.

## Typography and formats

| Item | de-DE | de-CH |
| --- | --- | --- |
| Quotation marks | „Text“ | «Text» (follow the project if it uses „…“) |
| ß | Straße, Größe | Strasse, Grösse |
| Numbers | 38,5 | 38,5; amounts often 1'250.50 (follow the UI) |
| Date | 01.12.2026 | 01.12.2026 |
| Time | 14:30 Uhr | 14:30 Uhr |

- Use a dash with spaces for asides („– so“), not a hyphen.
- Write numbers from 1 to 12 as words in running text, except with units: „drei
  Berichte“, „5 MB“.
- Write keyboard shortcuts with `+`: <kbd>Strg</kbd> + <kbd>S</kbd>. Name keys
  in German (Strg, Entf, Eingabetaste). On macOS, name both when needed.

## Alt text and captions

- Describe what the image shows and why it matters for the step: „Menü
  ‚Exportieren‘ mit markiertem Eintrag ‚Als CSV exportieren‘“. Alt text cannot
  use bold, so quote UI labels instead.
- Do not start alt text with „Bild von“ or „Screenshot von“.
- Keep the essential information in the text. The image only confirms it.

## Glossary

Keep a short glossary page (Referenz) when the tool has domain terms. Use each
term in one meaning only, and use the same term everywhere, including in alt text.
