import {ArrowLeftIcon} from '@sanity/icons/ArrowLeft'

import {Button} from '../../../ui-components/button/Button'
import {backButton} from './DetailBackButton.css'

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
      className={backButton}
      icon={ArrowLeftIcon}
      mode="bleed"
      onClick={onClick}
      text={text}
      data-testid={testId}
    />
  )
}
