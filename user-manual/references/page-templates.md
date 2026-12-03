# Page templates

Copy a template and fill it in. Leave out sections that would stay empty. The
examples use the Sie form.

Contents: [Manual layout](#manual-layout) · [Übersicht](#übersicht-index) ·
[Tutorial](#tutorial) · [Anleitung](#anleitung) · [Referenz](#referenz) ·
[Erklärung](#erklärung)

## Manual layout

```text
docs/handbuch/
  index.md                  Übersicht: what the tool does and links to all pages
  erste-schritte.md         Tutorial
  anleitungen/              one Anleitung per task
  referenz/                 fields, settings, roles, glossary
  erklaerungen/             concepts and background
  bilder/                   generated, do not edit by hand
  videos/                   generated, do not edit by hand
  capture.mjs               generates bilder/ and videos/
```

## Übersicht (index)

```markdown
# <Tool> – Handbuch

<Tool> hilft Ihnen, <main benefit in one sentence>.

## Erste Schritte
- [Ersten Bericht erfassen](erste-schritte.md)

## Anleitungen
- [Bericht exportieren](anleitungen/bericht-exportieren.md)

## Referenz
- [Felder im Berichtsformular](referenz/berichtsformular.md)

## Erklärungen
- [Wie die Freigabe funktioniert](erklaerungen/freigabe.md)
```

## Tutorial

A guided first success. Use a fixed example, so every reader gets the same result.

```markdown
# Erste Schritte: <outcome>

In diesem Tutorial <do X> Sie <a concrete small result>. Das dauert etwa <n> Minuten.

## Voraussetzungen
- <account, role, or access>

## 1. <First milestone>
1. <Step>
2. <Step>

   ![<alt text>](bilder/<name>.png)

Sie sehen jetzt <visible result>.

## 2. <Next milestone>
…

## Geschafft
Sie haben <result>. Als Nächstes: [<Anleitung>](anleitungen/<page>.md).
```

## Anleitung

One real task. Assume the reader knows what they want.

```markdown
# <Infinitive task, e.g. Bericht exportieren>

<One sentence: what this achieves and when you need it.>

## Voraussetzungen
- <role or prior state, only if needed>

## Schritte
1. <Verb-first step>.
2. <Step>. <Visible result.>

   ![<alt text>](../bilder/<name>.png)

## Ergebnis
<How the reader knows it worked.>

## Siehe auch
- [<Referenz or Erklärung>](../referenz/<page>.md)
```

## Referenz

Facts to look up. Mirror the structure of the UI. Do not include instructions.

```markdown
# <Noun, e.g. Felder im Berichtsformular>

| Feld | Pflicht | Beschreibung |
| --- | --- | --- |
| **Titel** | Ja | Name des Berichts, höchstens 80 Zeichen. |
| **Stunden** | Ja | Arbeitszeit in Stunden, mit Komma, z. B. `38,5`. |
```

## Erklärung

Background and reasons. Do not include steps; link to the Anleitung instead.

```markdown
# Wie <concept> funktioniert

<Short paragraph: what it is and why it exists.>

## <Aspect>
<Short paragraphs or a list. A diagram helps if the concept has several states or roles.>

Zur Umsetzung: [<Anleitung>](../anleitungen/<page>.md).
```
