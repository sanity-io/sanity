import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ToggleArrowRightIcon} from '@sanity/icons/ToggleArrowRight'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode, useCallback, useEffect, useState} from 'react'

/** The `Details` margins, as theme space indexes (0 to 9). */
interface DetailsMarginProps {
  margin?: number
  marginX?: number
  marginY?: number
  marginTop?: number
  marginRight?: number
  marginBottom?: number
  marginLeft?: number
}

type DetailsTone = 'default' | 'primary' | 'positive' | 'caution' | 'critical' | 'suggest'

interface DetailsProps extends DetailsMarginProps {
  children?: ReactNode
  open?: boolean
  icon?: ReactNode
  title?: ReactNode
  tone?: DetailsTone
}

const styles = stylex.create({
  headerButton: {
    appearance: 'none',
    backgroundColor: 'transparent',
    backgroundImage: 'none',
    borderWidth: 0,
    cursor: 'default',
    display: 'block',
    font: 'inherit',
    lineHeight: 0,
    margin: 0,
    outline: 'none',
    padding: 0,
    textAlign: 'left',
    width: '100%',
  },
  header: {
    alignItems: 'center',
    display: 'flex',
  },
  iconBox: {
    display: 'flex',
  },
  arrow: {
    color: 'var(--card-muted-fg-color)',
    margin: '-0.375rem',
    transform: 'rotate(0)',
    transition: 'transform 100ms',
  },
  arrowOpen: {
    transform: 'rotate(90deg)',
  },
  iconSlot: {
    marginLeft: primitives['--sanity-space-1'],
  },
  titleBox: {
    flexBasis: '0%',
    flexGrow: 1,
    marginLeft: primitives['--sanity-space-1'],
    minWidth: 0,
  },
  tonePositive: {color: semantic['--sanity-color-badge-positive-fg']},
  tonePrimary: {color: semantic['--sanity-color-badge-primary-fg']},
  toneCaution: {color: semantic['--sanity-color-badge-caution-fg']},
  toneCritical: {color: semantic['--sanity-color-badge-critical-fg']},
  toneSuggest: {color: semantic['--sanity-color-badge-suggest-fg']},
  margin: (value: string) => ({margin: value}),
  marginX: (value: string) => ({marginInline: value}),
  marginY: (value: string) => ({marginBlock: value}),
  marginTop: (value: string) => ({marginTop: value}),
  marginRight: (value: string) => ({marginRight: value}),
  marginBottom: (value: string) => ({marginBottom: value}),
  marginLeft: (value: string) => ({marginLeft: value}),
  content: {
    marginTop: primitives['--sanity-space-3'],
  },
})

const TONE_STYLES = {
  default: undefined,
  primary: styles.tonePrimary,
  positive: styles.tonePositive,
  caution: styles.toneCaution,
  critical: styles.toneCritical,
  suggest: styles.toneSuggest,
} as const

const SPACE = [
  primitives['--sanity-space-0'],
  primitives['--sanity-space-1'],
  primitives['--sanity-space-2'],
  primitives['--sanity-space-3'],
  primitives['--sanity-space-4'],
  primitives['--sanity-space-5'],
  primitives['--sanity-space-6'],
  primitives['--sanity-space-7'],
  primitives['--sanity-space-8'],
  primitives['--sanity-space-9'],
]

function space(index: number | undefined): string | undefined {
  return index === undefined ? undefined : SPACE[index]
}

export function Details(props: DetailsProps) {
  const {
    children,
    open: openProp,
    icon,
    title = 'Details',
    tone,
    margin,
    marginX,
    marginY,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
  } = props
  const [open, setOpen] = useState(openProp || false)

  const handleToggle = useCallback(() => setOpen((v) => !v), [])

  // oxlint-disable-next-line react/set-state-in-effect -- pre-existing violation, to be fixed in a follow-up
  useEffect(() => setOpen(openProp || false), [openProp])

  const toneStyle = tone ? TONE_STYLES[tone] : undefined

  return (
    <div
      {...stylex.props(
        margin !== undefined && styles.margin(space(margin)!),
        marginX !== undefined && styles.marginX(space(marginX)!),
        marginY !== undefined && styles.marginY(space(marginY)!),
        marginTop !== undefined && styles.marginTop(space(marginTop)!),
        marginRight !== undefined && styles.marginRight(space(marginRight)!),
        marginBottom !== undefined && styles.marginBottom(space(marginBottom)!),
        marginLeft !== undefined && styles.marginLeft(space(marginLeft)!),
      )}
    >
      <button type="button" onClick={handleToggle} {...stylex.props(styles.headerButton)}>
        <div {...stylex.props(styles.header)}>
          <div data-open={open ? '' : undefined} {...stylex.props(styles.iconBox)}>
            <Icon
              icon={ToggleArrowRightIcon}
              size="md"
              xstyle={[styles.arrow, toneStyle, open && styles.arrowOpen]}
            />
          </div>
          {icon && <div {...stylex.props(styles.iconSlot)}>{icon}</div>}
          <div {...stylex.props(styles.titleBox)}>
            <Text
              type="label"
              color="inherit"
              maxLines={1}
              hasTruncateTooltip={false}
              display="block"
              hasCapsize
              xstyle={toneStyle}
            >
              {title}
            </Text>
          </div>
        </div>
      </button>

      <div {...stylex.props(styles.content)} hidden={!open}>
        {children}
      </div>
    </div>
  )
}
