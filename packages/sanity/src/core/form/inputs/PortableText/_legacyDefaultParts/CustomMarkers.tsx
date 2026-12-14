/* oxlint-disable i18next/no-literal-string */
import {TextWithTone} from '../../../../components/textWithTone/TextWithTone'

// This is the fallback marker renderer if the block editor didn't get the 'renderCustomMarkers' prop
// You will probably only see this when you first start to play with custom markers as a developer
export function DefaultCustomMarkers() {
  return (
    <TextWithTone size={1} tone="neutral">
      This is a example custom marker, please implement <code>renderCustomMarkers</code> function.
    </TextWithTone>
  )
}
