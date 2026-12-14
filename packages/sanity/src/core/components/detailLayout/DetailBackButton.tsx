import {ArrowLeftIcon} from '@sanity/icons/ArrowLeft'
import * as stylex from '@stylexjs/stylex'

import {Button} from '../../../kit'

// The bleed back-button carries its own horizontal padding, which would push the label right of the
// title/table left edge. Cancel that padding so the button sits on the same hard left line as
// everything below it, framing the pane.
const styles = stylex.create({
  backAlign: {marginLeft: -8},
})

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
      icon={ArrowLeftIcon}
      mode="bleed"
      onClick={onClick}
      text={text}
      textWeight="regular"
      padding={2}
      xstyle={styles.backAlign}
      data-testid={testId}
    />
  )
}
