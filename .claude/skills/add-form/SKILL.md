---
name: add-form
description: Build a complete new form from a list of fields, with its definition, endpoint, translations, tests and documentation. Use when someone asks for a new form or screen that collects data, such as "create a cleaning check form".
---

# Add a form

A form is data. The frontend already draws any form, so **nothing in `src/features` or `src/app` should change**. If it seems to need a change, stop and explain why.

## 1. Ask for the specification

Talk in the language of the person, and in plain words: they may not be a programmer. Do not write any code in this step.

Start from what the person already said, and never ask for it again.

- **Nothing but the idea** ("create a form"): ask these four questions in one message, with an example of an answer:
  1. What is the form for, and what is it called?
  2. Which customers have it: all of them, or only some?
  3. What does the person fill in? For each field: its name, and whether it is required.
  4. Is there anything that must never be accepted, such as a date in the future or a repeated record?
- **A list of fields without details**: do not ask field by field. Fill in the table below with your suggestions, mark each one with "(suggested)", and ask only what you cannot guess, such as a limit or a business rule.
- **Everything is there**: go straight to the table.

If something cannot be done with the types below, such as a list of lines inside the form or a field that appears depending on another, say so now and suggest the closest option.

The result of this step is this table. Do not invent business rules.

- **Form**: title, id in kebab-case, and which customers have it (all of them, or a list)
- **Fields**, in the order they appear:

| Label | Name | Type | Required | Section | Size | Default | Limits or options | Rule in the backend |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Area | `area` | select | yes | | small | | Reception, Cutting line | must be one of the options |
| Water temperature (°C) | `waterTemperature` | number | yes | | small | | min 0, max 100 | same limits |
| Notes | `notes` | text | no | | full | | | |

Types: `text`, `number`, `date`, `checkbox`, `select` and `search-select`.

- Use `search-select` for a list that is too long to read at once, and `select` for a short one.
- `section`, `size`, `min` and `max` describe meaning. Never add pixels, columns or colors.
- A required `checkbox` means that it has to be checked. If "no" is a valid answer, it is not required.
- For a date, `defaultValue: 'today'` is resolved when the form opens.
- If a field needs another type, follow the `add-field-type` skill first.

Show the finished table, ask "Is this right?" and wait. Build only after a clear yes. If the person changes something, show the table again.

## 2. Build it

Everything is in `src/mock-server`, which stands for the backend.

1. **Definition**, in `forms/forms.ts`: add a `FormDefinition` with `schemaVersion: 1` and an `endpoint` that starts with `/api/`. Add it to `forms`, in the order of the work. If only some customers have it, add its id to `formClients`. A field that only one customer needs goes in `extraFields`, not here.
2. **Options**: write short and fixed ones in `options`. For data that changes, use `optionsSource` with an endpoint that returns a list.
3. **Storage**, in `db.ts`: add a list to `Db` and to `seed()`.
4. **Endpoint**, in `routes.ts`, or in `batches/workflow.ts` if it is a step of a batch: add a `POST` route and put it in `protectedRoutes`, so the session is checked.
   - Check every rule again, even the ones that the frontend also checks. An optional value can be missing, but when it comes it must be right.
   - Errors of a field: **422** with `{ errors: [{ field, code, message }] }`. A conflict: **409** with the same format and `field: null`.
   - Success: **201** with at least the `id` of the record. An optional `message` is shown to the user.
   - A limit used by the definition and by the rule is one constant, in `validation.ts`.
5. **Translations**, in `forms/translations.ts`: add the title, labels, sections, options and messages in Portuguese from Portugal.
6. **Contract**, in `docs/api.md`, in Portuguese: the endpoint, an example of the request, the answers and the error codes.

## 3. Test it

- Save a valid record, and check that each rule refuses a wrong one. Put these tests next to the endpoint.
- `session/session.test.ts` lists the forms of each customer. Update it, because the new form is expected to appear there.
- `forms/translations.test.ts` fails when a text of a customer is not translated.

Then run `npm test` and `npm run build`, and open the form with `npm run dev`:

- an empty required field and a value outside the limits stop the form before it is sent;
- an error of the backend appears next to its field, and the values stay;
- a valid record shows the summary;
- a customer that does not have the form does not see it.

## Before finishing

Check that `git status` shows no change in `src/features` or `src/app`. List the files you changed, the rules you were not sure about and anything you left out.
