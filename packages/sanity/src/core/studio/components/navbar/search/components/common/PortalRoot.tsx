import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

import {KitRoot} from '../../../../../../../kit'
import {useColorSchemeValue} from '../../../../../colorScheme'

const styles = stylex.create({
  // The root only sets the card variables and the colour scheme, so it takes no part in layout
  contents: {display: 'contents'},
})

/**
 * The search renders into a portal that can be `document.body`, which is outside the studio's kit
 * root. Its card variables (colours, focus ring, badge colours) are set again for what it holds.
 */
export function PortalRoot({children}: {children: ReactNode}) {
  const scheme = useColorSchemeValue()

  return (
    <KitRoot scheme={scheme} syncDocument={false} xstyle={styles.contents}>
      {children}
    </KitRoot>
  )
}
