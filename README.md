# Copilot Free Prompt Dashboard

**Prompt Desk** is a dependency-free library of reusable templates for GitHub Copilot Free. Try **Explain this code** from the quick-start card, or search for a template by task. Add your context, check the live preview, and copy the prompt into Copilot Chat.

![Dashboard screenshot](docs/screenshot.png)

## Features

- **31 built-in templates** across 11 categories: Code Generation, Refactoring, Testing, Debugging, Documentation, Code Review, Security, Performance, Git & PRs, Learning and Architecture.
- **Designed for Copilot Free/basic:** built-in templates are plain-language prompts for regular chat. They do not require a premium model, agent mode, slash commands or workspace-specific context features. Copilot Free has limited monthly usage; exact limits and feature availability depend on your account and Copilot client.
- **Fill-in variables:** `{{placeholders}}` become form fields. Values you enter are shared across templates during your session, so you only type your language or framework once.
- **Live preview** highlights filled values, missing placeholders and optional Copilot Chat tokens used in custom templates.
- **One-click copy** from a card or the detail view (`Ctrl`/`⌘` + `Enter`). It warns you if any placeholders are still empty.
- **Search** across titles, descriptions, tags and prompt text. Press `/` to focus the search box.
- **Library views:** All, Favorites, Recently used and My templates, plus a category filter and sorting. On narrow screens, open **Library filters** to change views or categories.
- **Library activity:** expand this section in the filters to see template and category counts, favorites, total copies and your most-used template.
- **Custom templates:** create, edit, duplicate (including built-ins) and delete, with undo.
- **Import / export** your custom templates as JSON.
- **Light and dark themes** that follow your OS setting by default. Responsive down to phone sizes, keyboard accessible, and respects reduced motion.

## Quick start

No build step and no dependencies. Either:

- open `index.html` directly in a modern browser, or
- serve the folder with any static server, e.g. `python3 -m http.server 8000`, then visit <http://localhost:8000>.

You can host it anywhere static files are served, such as GitHub Pages.

## Using a template with Copilot

1. Click a card to open it, fill in the variables, and click **Copy prompt**.
2. Paste the prompt into Copilot Chat. Built-in prompts include code or project-context fields, so you can use them in any chat surface by pasting in the relevant context.

Built-in prompts are intentionally plain text and do not depend on paid-only capabilities or IDE-specific context features. Optional slash commands, `#` variables and `@` participants in custom templates are client-specific; if a token is not recognized, replace it with a plain-language instruction and paste the needed context.

## Template syntax

```text
Write unit tests for the following code using {{test_framework}}:

{{code}}

Cover these edge cases: {{edge_cases}}
```

- Variables use `{{name}}`. Names start with a letter and may contain letters, digits, `_` and `-`.
- Field labels come from the name (`test_framework` → "Test framework"). Names containing words like `code`, `error`, `diff`, `schema`, `context` or `snippet` get a multi-line text area.
- Empty variables are left as `{{name}}` in the copied text.

## Import / export format

**Export** downloads `copilot-prompt-templates.json` with your custom templates. **Import** accepts either that file or a plain array:

```json
{
  "version": 1,
  "templates": [
    {
      "title": "Generate a typed API client",
      "category": "Integrations",
      "description": "Create a typed client from an OpenAPI snippet.",
      "tags": ["api", "openapi"],
      "tip": "Paste relevant project context into the prompt.",
      "body": "Generate a {{language}} client for this API description:\n\n{{openapi_snippet}}"
    }
  ]
}
```

`title` and `body` are required. Entries without them are skipped, and ids that are missing or already in use get a new id, so imports never overwrite existing templates.

## Adding built-in templates

Edit `js/templates.js` and add an object with a unique `id`, `title`, `category`, `description`, `tags`, optional `tip`, and `body`. New categories show up automatically. To give one a fixed color, add it to `CATEGORY_COLORS` in `js/lib.js`.

## Data and privacy

Everything stays in your browser. `localStorage` (key `copilot-prompt-dashboard:v1`) stores only your custom templates, favorites, copy counts, theme and sort order. **Variable values are never persisted**, because they often contain code or error output, so they are cleared when you reload the page.

## Project structure

```text
index.html          Page shell and dialogs
css/styles.css      Theme tokens, layout and components
js/lib.js           Pure logic (parsing, filling, filtering, stats, import validation)
js/templates.js     Built-in prompt templates
js/app.js           UI rendering, events, persistence
tests/lib.test.js   Unit tests for js/lib.js
```

## Tests

The tests use Node's built-in runner (Node 18+), so there's nothing to install:

```sh
node --test tests/
```

## Browser support

Current versions of Chrome, Edge, Firefox and Safari. Requires `<dialog>`, CSS `:has()` and `color-mix()`.
