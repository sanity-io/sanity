/**
 * The resting border of an empty selection checkbox: the quietest mix of the text colour into the
 * background that still reaches the 3:1 WCAG asks of a control's boundary, so the column reads as a
 * rail. The share of text colour that gets there depends on the scheme (the mix is computed for the
 * theme's default surface, and the shares carry a small margin), and `background` is the colour of
 * the surface behind the box.
 *
 * @internal
 */
export function checkboxRestBorder(background: string): string {
  return `light-dark(color-mix(in srgb, var(--card-fg-color) 52%, ${background}), color-mix(in srgb, var(--card-fg-color) 39%, ${background}))`
}
