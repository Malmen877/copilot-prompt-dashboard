# Retail Prompt Desk

**Retail Prompt Desk** is a dependency-free prompt library for retail store managers using **GitHub Copilot Free**. Review sales numbers, draft staff schedules and explore anonymous employee survey patterns. Start with **Daily sales check**, add approved store data, check the live preview and copy the prompt into Copilot Chat.

This is a **prompt builder**, not an analytics engine or a scheduling system. It does not connect to a point-of-sale system, HR platform, spreadsheet account or Copilot API. Copilot's response appears in your separate chat, not in this dashboard.

![Dashboard screenshot](docs/screenshot.png)

## Features

- **24 built-in retail templates** across three categories: Sales Analysis, Staff Scheduling and Employee Surveys.
- **Designed for Copilot Free/basic:** built-in templates are plain-language prompts for regular chat. They do not require a premium model, agent mode, slash commands or workspace-specific context features. Copilot Free has limited monthly usage; exact limits and feature availability depend on your account and Copilot client.
- **Spreadsheet-friendly fields:** paste text tables or CSV with column headers into multiline fields. Retail-specific guidance explains which inputs to supply. Fields with the same name share values during the current tab session; check them before switching periods or datasets.
- **Live preview** highlights filled values, missing placeholders and optional Copilot Chat tokens used in custom templates.
- **One-click copy** from a card or the detail view (`Ctrl`/`⌘` + `Enter`). It warns you if any placeholders are still empty.
- **Search** across titles, descriptions, tags and prompt text. Press `/` to focus the search box.
- **Library views:** All, Favorites, Recently used and My templates, plus a category filter and sorting. On narrow screens, open **Library filters** to change views or categories.
- **Library activity:** expand this section in the filters to see template and category counts, favorites, total copies and your most-used template.
- **Custom templates:** create, edit, duplicate (including built-ins) and delete, with undo.
- **Import / export** your custom templates as JSON.
- **Light and dark themes** that follow your OS setting by default. Responsive down to phone sizes, keyboard accessible, and respects reduced motion.

## Retail library

| Category | Templates |
| --- | --- |
| Sales Analysis | Daily sales check; weekly sales review; sales-dip diagnosis; product/category sales; busy trading hours; promotion review; next-week forecast; spreadsheet quality check |
| Staff Scheduling | Weekly rota; demand-based coverage; break planning; schedule review; shift swaps; labor budget; shift distribution; last-minute coverage gaps |
| Employee Surveys | Feedback themes; aggregate scores; survey-round comparison; 30-day action plan; listening session; team follow-up; pulse-survey design; leadership briefing |

Sales prompts request explicit definitions, formulas and missing-data checks rather than invented figures. Scheduling prompts require availability, role coverage and supplied working-time rules, and flag infeasible plans for human review. Survey prompts require an organization-approved minimum reporting group size, suppress small groups, and prohibit identifying respondents or using survey opinions for individual employment decisions. These are instructions to the chat model, not automated validation or privacy guarantees.

## Quick start

No build step and no dependencies. Either:

- open `index.html` directly in a modern browser, or
- serve the folder with any static server, e.g. `python3 -m http.server 8000`, then visit <http://localhost:8000>.

You can host it anywhere static files are served, such as GitHub Pages.

## Using a template with Copilot

1. Click a card to open it, fill in the variables, and click **Copy prompt**.
2. Paste the prompt into Copilot Chat. No file upload, paid integration or connection to your store systems is required.
3. Check the response against your source data. Review every schedule and its applicable rules before using it.

For **sales**, paste a manageable table with dates, currency, net sales and any available targets, transactions or units. Supply comparable periods and definitions; missing figures should remain missing.

For **schedules**, use coded staff IDs, date/time availability, qualified roles, contracted hours, required coverage and your mandatory break/rest/overtime rules. Do not paste personal reasons for absence or individual pay records.

For **surveys**, use approved, de-identified feedback or aggregate results, include respondent counts and exact question wording/scales, and specify your organization's minimum reportable group size. Do not paste names, identifying anecdotes or sensitive personal information. A small store may not have enough respondents for safe reporting; a numeric threshold alone does not guarantee anonymity.

Built-in prompts are intentionally plain text and do not depend on paid-only capabilities or IDE-specific context features. Optional slash commands, `#` variables and `@` participants in custom templates are client-specific; if a token is not recognized, replace it with a plain-language instruction and paste the needed context.

## Template syntax

```text
Review this retail sales table for {{reporting_period}}:

{{sales_data}}

Explain the target gap and suggest three actions for the store manager.
Show calculations and flag missing data rather than inventing figures.
```

- Variables use `{{name}}`. Names start with a letter and may contain letters, digits, `_` and `-`.
- Field labels come from the name (`sales_data` → "Sales data"). Names containing words such as `data`, `availability`, `schedule`, `rules`, `hours`, `context` or `constraints` get a multiline text area. Existing custom-template field conventions remain supported.
- Empty variables are left as `{{name}}` in the copied text.

## Import / export format

**Export** downloads `copilot-prompt-templates.json` with your custom templates. **Import** accepts either that file or a plain array:

```json
{
  "version": 1,
  "templates": [
    {
      "title": "Review weekend sales",
      "category": "Sales Analysis",
      "description": "Prepare a short weekend trading review.",
      "tags": ["sales", "weekend"],
      "tip": "Use approved store totals and comparable trading days.",
      "body": "Review this retail sales table for {{reporting_period}}:\n\n{{sales_data}}\n\nShow your calculations, flag missing data and suggest three actions."
    }
  ]
}
```

`title` and `body` are required. Entries without them are skipped, and ids that are missing or already in use get a new id, so imports never overwrite existing templates.

## Adding built-in templates

Edit `js/templates.js` and add an object with a unique `id`, `title`, `category`, `description`, `tags`, optional `tip`, and `body`. Category guidance from `GUIDANCE` is appended to every built-in body, so it is also included in previews and quick copies. Add guidance there when introducing a new built-in category. Custom templates do not receive this guidance automatically; duplicate a built-in to retain its instructions.

New categories show up automatically. To give one a fixed color, add it to `CATEGORY_COLORS` in `js/lib.js`. Add input guidance to `FIELD_HINTS` in `js/app.js` where needed.

## Data and privacy

The dashboard does not transmit entered data or call an AI service. **Variable values stay in the current tab's memory and are not saved by the dashboard**; reload to discard them. **Clear fields** removes the current template's field values, including their reuse in other templates; it does not clear unrelated fields. Copying puts the prompt and filled values on your clipboard. Pasting into Copilot shares that content with the service under its applicable terms and your organization's policy.

`localStorage` (key `copilot-prompt-dashboard:v1`) stores custom templates, favorites, copy counts, theme and sort order. **Custom template text is persisted and included in JSON exports.** Save reusable instructions and placeholders there, never actual staff records, survey responses or confidential figures.

Only use information your organization allows in Copilot Free. De-identify before entering it: this app does not automatically anonymize data or enforce group-size thresholds. Verify calculations, keep schedule approval with a manager and use survey patterns to improve team processes, not to judge individuals.

The retail update replaces the old developer built-ins with new IDs. Existing custom templates, theme and sort preferences are preserved. Favorites and usage for removed built-ins are not shown or reassigned to unrelated retail prompts.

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
