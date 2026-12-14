import {type ComponentProps} from 'react'

/** The variant colour, as `VariantMark` paints it. */
const VARIANT_COLOR = 'var(--card-badge-suggest-icon-color)'

/** The `@sanity/icons` RhombusFilled path, unchanged, in its 25-unit box. */
const RHOMBUS_PATH =
  'M11.7929 5.20708C12.1834 4.81655 12.8166 4.81655 13.2071 5.20708L19.7929 11.7929C20.1834 12.1834 20.1834 12.8166 19.7929 13.2071L13.2071 19.7929C12.8166 20.1834 12.1834 20.1834 11.7929 19.7929L5.20711 13.2071C4.81658 12.8166 4.81658 12.1834 5.20711 11.7929L11.7929 5.20708Z'

/**
 * Variants as a whole, as the calendar stands for releases: two `@sanity/icons` rhombi on one
 * horizontal line, the one behind in a lighter tint of the variant colour. The single rhombus
 * (`VariantMark`) stays the mark of one variant. Draws into the same 25-unit box as
 * `@sanity/icons`, in the variant colour.
 *
 * @internal
 */
export function VariantsMark(props: ComponentProps<'svg'>) {
  return (
    <svg
      data-sanity-icon="variants"
      fill="none"
      height="1em"
      viewBox="0 0 25 25"
      width="1em"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d={RHOMBUS_PATH}
        // Painted on the paths: an icon wrapper's colour must not turn variants grey
        style={{fill: VARIANT_COLOR}}
        opacity={0.45}
        transform="translate(9.2 12.5) scale(0.78) translate(-12.5 -12.5)"
      />
      <path
        d={RHOMBUS_PATH}
        style={{fill: VARIANT_COLOR}}
        transform="translate(15.8 12.5) scale(0.78) translate(-12.5 -12.5)"
      />
    </svg>
  )
}

/**
 * One variant's rhombus as an icon component, at the size `VariantMark` draws in rows: the same
 * `@sanity/icons` path in the standard 25-unit box, scaled down about its centre, so it sits in a
 * menu's icon column like any icon while matching the variant marks on list rows.
 *
 * @internal
 */
export function VariantRowIcon(props: ComponentProps<'svg'>) {
  return (
    <svg
      data-sanity-icon="variant-row"
      fill="none"
      height="1em"
      viewBox="0 0 25 25"
      width="1em"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d={RHOMBUS_PATH}
        fill="currentColor"
        transform="translate(12.5 12.5) scale(0.72) translate(-12.5 -12.5)"
      />
    </svg>
  )
}
