import {Spinner, Text} from '@sanity/ui'
import {clsx} from 'clsx'

import {Layer} from '../../../ui-components/layer/Layer'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {card, cardDebug, cardFill, cardFlow, spinner, text} from './LoadingBlock.css'

// `Layer` sets its own inline `position: relative`, which only an inline style can override
const FILL_STYLE = {position: 'absolute'} as const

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
  const Root = fill ? Layer : 'div'

  return (
    <Root
      className={clsx(card, fill ? cardFill : cardFlow, DEBUG_MODE && cardDebug)}
      data-testid="loading-block"
      style={fill ? FILL_STYLE : undefined}
    >
      {/* The fade runs on a wrapper: the ui5 Spinner's own `animation` is its rotation */}
      <span className={spinner}>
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
    <Text className={text} muted size={1} as="div" trim={true}>
      {title || t('common.loading')}
    </Text>
  )
}
