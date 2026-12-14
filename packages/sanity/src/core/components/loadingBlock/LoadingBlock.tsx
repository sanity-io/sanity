import {Spinner} from '@astryxdesign/core/Spinner'
import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {useTranslation} from '../../i18n/hooks/useTranslation'

// Enable to force debug background
const DEBUG_MODE = false

// Duration to wait before initial spinner appears
const SPINNER_DELAY = '750ms'

// Duration to wait before text appears (if enabled)
const TEXT_DELAY = '2000ms'

const fadeIn = stylex.keyframes({
  from: {opacity: 0},
  to: {opacity: 1},
})

const styles = stylex.create({
  root: {
    alignItems: 'center',
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    gap: primitives['--sanity-space-3'],
    justifyContent: 'center',
  },
  fill: {
    inset: 0,
    height: '100%',
    position: 'absolute',
    width: '100%',
  },
  // `-webkit-fill-available` wins where the browser supports it, `stretch` is the fallback
  flow: {
    minHeight: '75px',
    height: {
      'default': 'stretch',
      '@supports (height: -webkit-fill-available)': '-webkit-fill-available',
    },
    width: {
      'default': 'stretch',
      '@supports (width: -webkit-fill-available)': '-webkit-fill-available',
    },
  },
  debug: {
    backgroundImage: 'linear-gradient(#5555ca, #daf9f9)',
    borderWidth: 2,
    borderStyle: 'solid',
    borderColor: 'black',
  },
  // The fade runs on a wrapper, so it does not replace the spinner's own rotation
  spinner: {
    animationName: fadeIn,
    animationDuration: '500ms',
    animationTimingFunction: 'ease-out',
    animationDelay: SPINNER_DELAY,
    animationFillMode: 'both',
  },
  text: {
    display: 'block',
    animationName: fadeIn,
    animationDuration: '1500ms',
    animationTimingFunction: 'ease-out',
    animationDelay: TEXT_DELAY,
    animationFillMode: 'both',
  },
})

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
  return (
    <div
      {...stylex.props(styles.root, fill ? styles.fill : styles.flow, DEBUG_MODE && styles.debug)}
      data-testid="loading-block"
    >
      <span {...stylex.props(styles.spinner)}>
        <Spinner shade="subtle" size="lg" />
      </span>
      {showText && <LoadingText title={title} />}
    </div>
  )
}

function LoadingText({title}: {title?: string | null}) {
  const {t} = useTranslation()

  return (
    <span {...stylex.props(styles.text)}>
      <Text type="supporting" color="secondary" display="block">
        {title || t('common.loading')}
      </Text>
    </span>
  )
}
