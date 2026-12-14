import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {Layer} from '@sanity/ui'
import * as stylex from '@stylexjs/stylex'
import {Spinner, Text} from 'ui5'

import {useTranslation} from '../../i18n/hooks/useTranslation'

// Duration to wait before initial spinner appears
const SPINNER_DELAY = 750 // ms

// Duration to wait before text appears (if enabled)
const TEXT_DELAY = 2000 // ms

const fadeIn = stylex.keyframes({
  from: {opacity: 0},
  to: {opacity: 1},
})

// The root is a plain `div`, or a `Layer` when `fill` is set.
// The spinner and the label stack in flow, so the gap keeps them apart in every frame.
const styles = stylex.create({
  card: {
    alignItems: 'center',
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    gap: primitives['--sanity-space-3'],
    justifyContent: 'center',
  },

  cardFill: {
    bottom: 0,
    height: '100%',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    width: '100%',
  },

  // `-webkit-fill-available` wins where the browser supports it, `stretch` is the fallback: the
  // same outcome as the styled-components original, which declared `stretch` first and
  // `-webkit-fill-available` second.
  cardFlow: {
    minHeight: 75,
    height: {
      'default': 'stretch',
      '@supports (height: -webkit-fill-available)': '-webkit-fill-available',
    },
    width: {
      'default': 'stretch',
      '@supports (width: -webkit-fill-available)': '-webkit-fill-available',
    },
  },

  // The debug tint of the original also set `mix-blend-mode: multiply` on the root's children,
  // which StyleX cannot reach from here
  cardDebug: {
    background: 'linear-gradient(#5555ca, #daf9f9)',
    borderWidth: 2,
    borderStyle: 'solid',
    borderColor: 'black',
  },

  // On a plain `span` around the spinner: nothing else styles the wrapper
  spinner: {
    animationName: fadeIn,
    animationDuration: '500ms',
    animationTimingFunction: 'ease-out',
    animationDelay: `${SPINNER_DELAY}ms`,
    animationIterationCount: 1,
    animationDirection: 'normal',
    animationFillMode: 'both',
    animationPlayState: 'running',
  },

  text: {
    animationName: fadeIn,
    animationDuration: '1500ms',
    animationTimingFunction: 'ease-out',
    animationDelay: `${TEXT_DELAY}ms`,
    animationIterationCount: 1,
    animationDirection: 'normal',
    animationFillMode: 'both',
    animationPlayState: 'running',
  },
})

// Enable to force debug background
const DEBUG_MODE = false

interface LoadingTestProps {
  /** Absolutely positions this component when `true`. */
  fill?: boolean
  /** Optionally show loading title. If `true`, both text and spinner will appear and animate after an initial delay */
  showText?: boolean
  /**
   * Text to display underneath the spinner.  If omitted, will default to `'Loading'`.
   * If providing a value, avoid using trailing ellipses.
   *
   * @defaultValue `'Loading'`
   */
  title?: string | null
}

/**
 * A generic loading container which displays a spinner and text.
 * The spinner won't initially be visible and fades in after a short delay.
 *
 * @internal
 */
export function LoadingBlock({fill, showText, title}: LoadingTestProps) {
  // The styled-components original passed this to `styled(Card)` as `as`, which replaced the Card
  // outright: the root was never a Card, only a `div` or a `Layer`.
  const Root = fill ? Layer : 'div'

  return (
    <Root
      {...stylex.props(
        styles.card,
        fill ? styles.cardFill : styles.cardFlow,
        DEBUG_MODE && styles.cardDebug,
      )}
      data-testid="loading-block"
    >
      {/* The fade runs on a wrapper: the ui5 Spinner's own `animation` is its rotation */}
      <span {...stylex.props(styles.spinner)}>
        <Spinner
          style={{
            color: 'var(--sui-foreground-low)',
          }}
        />
      </span>
      {showText && <LoadingText title={title} />}
    </Root>
  )
}

function LoadingText({title}: {title?: string | null}) {
  const {t} = useTranslation()

  return (
    <Text className={stylex.props(styles.text).className} muted size={1} as="div" trim={true}>
      {title || t('common.loading')}
    </Text>
  )
}
