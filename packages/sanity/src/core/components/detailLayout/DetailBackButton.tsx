import {ArrowLeftIcon} from '@sanity/icons/ArrowLeft'
import * as stylex from '@stylexjs/stylex'

import {Button} from '../../../ui-components/button/Button'

const styles = stylex.create({
  // The bleed back-button carries its own horizontal padding, which would push the label right of
  // the title/table left edge. Cancel that padding so the button sits on the same hard left line as
  // everything below it, framing the pane.
  back: {
    marginLeft: -8,
  },
})

const BACK_CLASS_NAME = stylex.props(styles.back).className

/**
 * `← Back to all <X>` — the single back affordance at the top-left of a detail page. The entity
 * title headlines the pane below, so the back control does not repeat it; it only says where "back"
 * goes. Shared by the Releases and Variant-definition detail pages so both read as one family.
 *
 * @internal
 */
export function DetailBackButton(props: {
  text: string
  onClick: () => void
  testId?: string
}): React.JSX.Element {
  const {text, onClick, testId} = props
  return (
    <Button
      className={BACK_CLASS_NAME}
      data-testid={testId}
      icon={ArrowLeftIcon}
      mode="bleed"
      onClick={onClick}
      text={text}
      tooltipProps={null}
    />
  )
}
