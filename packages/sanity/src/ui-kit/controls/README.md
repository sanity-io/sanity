# Controls (Studio UI kit)

`Button`, `IconButton`, `PressArea`, `TextInput`, `TextArea`, `Select`, `Checkbox`, `Radio` and
`Switch`: the native, interactive controls of the kit. Rules and token conventions are in
`../README.md`. This file only covers what is specific to this area.

## Native elements, no Base UI

Every control renders the element `@sanity/ui` v4 rendered (`<button>`, `<input>`, `<textarea>`,
`<select>`, `<input type="checkbox|radio">`) and keeps `onChange(event)` with
`event.currentTarget.value` / `.checked`. Base UI's `Button`, `Input`, `Checkbox`, `Radio` and
`Switch` were checked and not used:

- Base UI `Button` forces `role="button"` onto anything but a `<button>` and its docs say not to
  render links with it, but 13 call sites render `as="a"`. It also owns `data-disabled`, which the
  v4 markup sets to `"true"`/`"false"`.
- Base UI `Checkbox`, `Radio` and `Switch` render a `<span role=…>` plus a hidden input, which
  changes the DOM, the event target and `form` behaviour the call sites and tests rely on.
- Base UI `Input` is `Field.Control`: a native input, but its only gain over `<input>` is the
  `Field` wiring, which no call site uses.

## Props: one `Button` for v4 and ui5 call sites

`Button` takes the v4 props (`mode`, `tone`, `icon`, `iconRight`, `padding`, `radius`, …) and the
`ui5` ones (`level`, `density`, `iconStart`, `iconEnd`, `pressed`, `fullWidth`, `tone="neutral"`):

| `ui5`                         | Maps to                        |
| ----------------------------- | ------------------------------ |
| `level="primary"`             | `mode="default"` (solid)       |
| `level="secondary"`           | `mode="ghost"`                 |
| `level="tertiary"`            | `mode="bleed"`                 |
| `tone="neutral"`              | `tone="default"`               |
| `density="regular" / "loose"` | `padding` and `gap` 2 / 3      |
| `pressed`                     | `selected` plus `aria-pressed` |
| `fullWidth`                   | `width="fill"`                 |
| `iconStart` / `iconEnd`       | `icon` / `iconRight`           |

The two APIs have different default spacing (v4 padding 3, ui5 `density="regular"`, padding 2). A
call that passes any `ui5`-only prop gets the ui5 spacing, any other call the v4 spacing.
`IconButton` is a `Button` with `data-ui="IconButton"` and `level="primary"` by default.

## Generated classes

`internal/generate.mjs` writes the repetitive static classes, each a literal `css()` call:
`internal/textSize.css.ts` (trimmed text blocks per size and breakpoint),
`internal/inputMetrics.css.ts` (field font size, padding and gap per breakpoint) and
`button/buttonColors.css.ts` (the button's `--card-*` variables per mode, tone and state). Edit the
generator and re-run it, then `oxfmt` the output; never edit the generated files.

## Cascade notes

Panda emits one rule per declaration and does not order two rules of equal specificity by source,
so state rules are ordered by specificity (`:not([data-disabled='true'])`, `&&`), not by position.
Parent-state selectors key on the state of the native input (`input:checked + &`, `*:invalid + &`)
because the input and its representation are siblings.
