---
name: diataxis-docs
description: Writes and organizes technical documentation in a repository or docs site using the Diataxis four-part model, with simple language and lists. Use when creating or editing tutorials, how-to guides, reference pages, or explanation pages for a project's docs.
---

# diataxis-docs

Write clear technical documentation using the Diataxis four-part model. Keep wording simple and use ordered or bulleted lists instead of dense paragraphs.

## When to Use

- Writing or updating tutorials, how-to guides, reference pages, or explanation documents.
- Splitting mixed documentation into separate Diataxis quadrants.
- Simplifying technical explanations into plain language and scannable lists.

## Steps

1. Ask what the reader is trying to do right now. Choose the document type that serves their primary need.
   - **Learning → Tutorial.** Build a skill through a guided exercise with a small, observable result.
   - **Doing → How-to guide.** Complete a specific real-world task by following practical steps.
   - **Looking things up → Reference.** Find an exact fact, such as an API signature, CLI flag, schema field, or setting.
   - **Understanding → Explanation.** Make sense of why something works the way it does, including relevant concepts and trade-offs.
2. Write in simple language using short sentences and plain words where possible.
3. Prefer short paragraphs. Keep related sentences together when splitting them would interrupt the explanation.
4. Use numbered lists for ordered steps and bulleted lists for options, rules, prerequisites, or examples.

## Gotchas

- When a draft serves several reader needs, organize the page around its primary need. Move substantial material that serves another need to a suitable page and link to it where readers need it.
- Dense walls of text: Break long prose into short paragraphs and lists so readers can scan quickly.

## Scope

Use this workflow for documentation changes. Answer quick questions directly. For a narrow copyedit, preserve the page's organization unless the user asks to restructure it. When the user wants a shareable document in a document tool rather than project files, use that tool and apply the quadrant rules inside it.

## Worked example

The same topic, display language, can serve four different reader needs.

| Reader need | Reader question | Document type |
| --- | --- | --- |
| Learning | “Can you walk me through localizing my first screen?” | Tutorial |
| Doing | “How do I switch the app to German?” | How-to guide |
| Looking things up | “Which locale codes does the app support?” | Reference |
| Understanding | “Why does the app fall back to another language?” | Explanation |

Input request — Edit a page for readers who want to change the display language. The page also lists every supported language and locale code.

Use a how-to guide for the task. Move the full list to the language reference. For this fictional app, the guide reads:

> ## Change the display language
>
> 1. Open Settings and select Language.
> 2. Choose Deutsch and select Save.
> 3. Check that the settings heading now reads Einstellungen.
>
> See the language reference for all supported languages and locale codes.
