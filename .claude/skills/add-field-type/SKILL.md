---
name: add-field-type
description: Add a new field type (component) to the dynamic forms, following the conventions of this project. Use when a form needs a kind of input that src/features/dynamic-form/fields does not have yet.
---

# Add a field type

Work in `src/features/dynamic-form`. Read `fields/props.ts`, `fields/useFieldInput.ts` and the existing field that is closest to the new one before writing anything.

First check that a new type is really needed. A new form, a new field of an existing type or a field for one customer is only data in `src/mock-server/forms/forms.ts`.

## Steps

The examples use a type called `textarea`.

1. **Schema**, in `schema/formSchema.ts`: add `const textareaField = baseField.extend({ type: z.literal('textarea') });` and include it in `knownField`. Only describe data here: no layout, styles or business rules.
2. **Component**, in `fields/TextareaField/TextareaField.tsx`:

   ```tsx
   import { FieldLayout } from '../FieldLayout';
   import type { FieldProps } from '../props';
   import { useFieldInput } from '../useFieldInput';
   import './TextareaField.scss';

   export function TextareaField(props: FieldProps) {
     const { layoutProps, inputProps } = useFieldInput(props);

     return (
       <FieldLayout {...layoutProps}>
         <textarea {...inputProps} onChange={(event) => props.onChange(event.target.value)} />
       </FieldLayout>
     );
   }
   ```

3. **Registry**, in `fields/fieldRegistry.ts`: map `textarea` to the component. TypeScript fails until this is done.
4. **Value**, in `schema/formValues.ts`: form values are always text. Change `toRequestBody` only if the backend expects something else, such as a number or a boolean.
5. **Styles**, in `fields/TextareaField/TextareaField.scss`: the component above imports this file, so create it. `src/styles.css` only covers `input` and `select`, and a `textarea` needs its own font, border and focus. If the shared styles are enough for your type, leave out both the file and the import.
6. **Test**, in `fields/fields.test.tsx`: find the field by its label, use it as a person would, and check what `onChange` receives. Add a test to `schema/formValues.test.ts` if step 4 changed.
7. **Backend**: add the type to `FieldDefinition` in `src/mock-server/forms/forms.ts` and describe it in `docs/api.md`, which is written in Portuguese.

## Rules

- A field only draws. It does not fetch, does not know the form and does not know the customer.
- Do not change `FormRenderer.tsx`. If a new type seems to need it, stop and explain why.
- Never import from `src/mock-server` outside `src/main.tsx` and `src/test/setup.ts`.
- Use the CSS variables from `src/styles.css`, so themes and touch sizes keep working. No fixed colors.
- It must work with the keyboard, with a screen reader and on a touch screen. Follow the WAI-ARIA pattern for custom widgets.
- Do not write texts for the user inside a component. Add them to `src/lib/texts.ts` in every language. Labels, options and errors come from the backend, in `src/mock-server/forms/translations.ts`.
- Names: `PascalCaseField` for the component and its folder, kebab-case for the type. Code and comments in English. Comment why, not what.
- Do not add a library without asking.

## Before finishing

Run `npm test` and `npm run build`. Then list the files you changed and anything you left out.
