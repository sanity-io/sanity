import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'
import {type ReactElement, type ReactNode} from 'react'

import {Tooltip} from '../../../ui-components/tooltip/Tooltip'
import {getReleaseTitleDetails} from '../util/getReleaseTitleDetails'

/** @internal */
export interface ReleaseTitleDetails {
  displayTitle: string
  fullTitle: string
  isTruncated: boolean
}

/** @internal */
export interface ReleaseTitleTextProps {
  /** `0` is the smallest and `1` the supporting text size. Defaults to the body size. */
  size?: 0 | 1
  weight?: 'regular' | 'medium' | 'semibold' | 'bold'
  muted?: boolean
}

/** @internal */
export interface ReleaseTitleProps {
  title: string | undefined
  fallback: string
  enableTooltip?: boolean
  tooltipMaxWidth?: string
  children?: (details: ReleaseTitleDetails) => ReactElement
  textProps?: ReleaseTitleTextProps
}

const DEFAULT_TOOLTIP_MAX_WIDTH = '300px'

const WEIGHTS = {regular: 'normal', medium: 'medium', semibold: 'semibold', bold: 'bold'} as const

const styles = stylex.create({
  inherit: {color: 'inherit', minWidth: 0},
  muted: {color: 'var(--card-muted-fg-color)'},
  tooltip: (maxWidth: string) => ({maxWidth}),
})

/** @internal */
export function ReleaseTitle(props: ReleaseTitleProps): ReactNode {
  const {title, fallback, enableTooltip = true, tooltipMaxWidth, children, textProps} = props
  const {displayTitle, fullTitle, isTruncated} = getReleaseTitleDetails(title, fallback)

  const renderedContent: ReactElement = children ? (
    children({displayTitle, fullTitle, isTruncated})
  ) : (
    <Text
      as="div"
      color="inherit"
      hasCapsize
      hasTruncateTooltip={false}
      size={textProps?.size === 0 ? 'xsm' : undefined}
      type={textProps?.size === undefined ? 'body' : 'supporting'}
      weight={textProps?.weight ? WEIGHTS[textProps.weight] : undefined}
      xstyle={[styles.inherit, textProps?.muted && styles.muted]}
    >
      {displayTitle}
    </Text>
  )

  if (isTruncated && enableTooltip) {
    return (
      <Tooltip
        content={
          <VStack xstyle={styles.tooltip(tooltipMaxWidth ?? DEFAULT_TOOLTIP_MAX_WIDTH)}>
            <Text as="div" hasCapsize type="supporting">
              {fullTitle}
            </Text>
          </VStack>
        }
      >
        {renderedContent}
      </Tooltip>
    )
  }

  return renderedContent
}
