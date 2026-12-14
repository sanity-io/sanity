import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {ChangeIndicator} from '../../../../changeIndicators/ChangeIndicator'

const styles = stylex.create({
  root: {
    width: '1px',
    height: '100%',
  },
})

// The change bar renders its own wrapper element, which has to fill the indicator's height. StyleX
// cannot style a descendant it does not render, so the rule lives in a stylesheet that React hoists
// into the head once.
const FILL_CSS = `
[data-pte-change-indicator] > div {
  height: 100%;
}
`

export function StyledChangeIndicatorWithProvidedFullPath(
  props: ComponentProps<typeof ChangeIndicator>,
) {
  const sx = stylex.props(styles.root)

  return (
    <>
      <style href="sanity-pte-change-indicator" precedence="default">
        {FILL_CSS}
      </style>
      <ChangeIndicator
        {...props}
        data-pte-change-indicator=""
        className={[sx.className, props.className].filter(Boolean).join(' ')}
        style={{...sx.style, ...props.style}}
      />
    </>
  )
}
