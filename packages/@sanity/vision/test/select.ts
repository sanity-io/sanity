import {fireEvent, screen, within} from '@testing-library/react'

/** The native `<select>` that sits beside the trigger of a kit `Select` and holds its value */
export function nativeSelectOf(trigger: HTMLElement): HTMLSelectElement {
  const select = trigger.parentElement?.querySelector('select')
  if (!select) throw new Error('The select has no native control beside its trigger')
  return select
}

/** The value of the kit `Select` with a test id */
export function selectValueOf(testId: string): string {
  return nativeSelectOf(screen.getByTestId(testId)).value
}

/** Opens a kit `Select` and picks the option named `name` from its list */
export function pickOption(trigger: HTMLElement, name: string) {
  fireEvent.click(trigger)
  // The native options of the hidden `<select>` are `option` roles too, so the list is told apart
  const listbox = screen
    .getAllByRole('listbox', {hidden: true})
    .find((candidate) => !(candidate instanceof HTMLSelectElement))
  if (!listbox) throw new Error('The select opened no list')
  fireEvent.click(within(listbox).getByRole('option', {hidden: true, name}))
}
