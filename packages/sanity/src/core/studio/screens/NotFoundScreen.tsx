/* oxlint-disable i18next/no-literal-string,@sanity/i18n/no-attribute-string-literals */
import {Heading} from '@astryxdesign/core/Heading'
import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'

import {Button} from '../../../ui-components/button/Button'
import {StudioCard} from '../../astryx'

const styles = stylex.create({
  card: {display: 'flex', height: '100%'},
  center: {flexBasis: '0%', flexGrow: 1},
})

export function NotFoundScreen(props: {onNavigateToDefaultWorkspace: () => void}) {
  return (
    <StudioCard tone="caution" xstyle={styles.card}>
      <HStack align="center" justify="center" xstyle={styles.center}>
        <VStack gap={5}>
          <Heading level={1} hasCapsize>
            Workspace not found
          </Heading>
          <HStack wrap="wrap">
            <Button
              text="Go to default workspace"
              onClick={props.onNavigateToDefaultWorkspace}
              mode="ghost"
            />
          </HStack>
        </VStack>
      </HStack>
    </StudioCard>
  )
}
