import {type LayoutProps} from '../../../../../../../kit'

/** The margin props the virtual list and its callers hand to a row. */
export type MarginProps = Pick<
  LayoutProps,
  'margin' | 'marginX' | 'marginY' | 'marginTop' | 'marginRight' | 'marginBottom' | 'marginLeft'
>

/** The padding props the virtual list and its callers hand to a row. */
export type PaddingProps = Pick<
  LayoutProps,
  | 'padding'
  | 'paddingX'
  | 'paddingY'
  | 'paddingTop'
  | 'paddingRight'
  | 'paddingBottom'
  | 'paddingLeft'
>
