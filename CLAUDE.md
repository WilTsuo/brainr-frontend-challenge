# Guidelines for this project

For everyone who works in this codebase, people and AI tools alike. The API contract is in [`docs/api.md`](docs/api.md). The reasons behind the design are in [`docs/DECISIONS.md`](docs/DECISIONS.md).

## The idea

The backend describes each form as data, and the frontend draws it. A new form, a field for one customer or a different order of fields should not need a frontend change.

Before writing frontend code, ask: **can this be data from the backend?**

| I want to… | Where |
| --- | --- |
| Add a form | Follow `.claude/skills/add-form/SKILL.md` |
| Change a form | `src/mock-server/forms/forms.ts` |
| Add a field for one customer | `extraFields`, in the same file |
| Add a new kind of input | Follow `.claude/skills/add-field-type/SKILL.md` |
| Change a business rule | The backend, in `src/mock-server`, and `docs/api.md` |
| Add a screen that is not a form | A new folder in `src/features` |

## Commands

```bash
npm run dev         # http://localhost:5173, add ?lang=pt for Portuguese
npm test            # all the tests, once
npm run build       # type check and production build
```

## Structure

```
src/
  app/                    start page, session and navigation
  components/             UI used by more than one feature
  features/
    dynamic-form/         draws, fills in and saves any form
      api/                requests, and both backend error formats turned into one
      schema/             checks and reads the form definition
      state/              values, errors and status of the form
      fields/             one component for each field type
    batches/              overview of the batches
  lib/                    small helpers without UI
  mock-server/            simulated backend
```

## Rules

**Frontend and backend**
- They only talk through `fetch`. Never import from `src/mock-server` outside `src/main.tsx` and `src/test/setup.ts`.
- Business rules live in the backend. The frontend shows its errors and does not repeat the rules. Simple limits, such as `min` and `max`, come in the form definition.
- The backend sends meaning, such as `section` or `size: "small"`, and never pixels, columns or CSS classes. The exception is the theme of a customer, in `cssVariables`.
- The customer comes from the session. Never write `if (customer === …)` in the frontend.
- Form definitions are checked with Zod when they arrive. Do not trust a response without checking it.
- A field type that the frontend does not know must not break the form.

**Code**
- Code, comments and commit messages in English. The files in `docs` are in Portuguese.
- Write a comment to explain why, not what.
- Keep it simple. Share code when it is really repeated, not in case it is needed later.
- Do not add a library without agreeing on it first.

**Interface**
- Texts of the frontend go in `src/lib/texts.ts`, in every language. Labels, options and errors come from the backend, in `src/mock-server/forms/translations.ts`.
- Use the CSS variables of `src/styles.css`, so themes and touch sizes keep working. Styles of a component go in a `.scss` file next to it.
- Everything must work with the keyboard, a screen reader and a touch screen.

**Tests**
- Test what a person sees and does: find by role or label, not by CSS class.
- Keep each test next to the file it tests. Fix a bug together with a test that fails without the fix.

## Before finishing

1. `npm test` and `npm run build` pass.
2. `docs/api.md` describes any change to the API.
3. The two original screens, Production Order and Quality Inspection, still work.
4. The commit has one purpose and a message such as `feat: …`, `fix: …`, `refactor: …`, `test: …` or `docs: …`.

`ENUNCIADO.html` is the challenge statement. Do not edit it.
