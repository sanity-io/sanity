import {Heading} from '@astryxdesign/core/Heading'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

import {StudioCard} from '../astryx'

export const ERROR_TITLE = 'Dev server stopped'
const ERROR_DESCRIPTION =
  'The development server has stopped. You may need to restart it to continue working.'

const styles = stylex.create({
  screen: {height: '100%'},
  container: {maxWidth: primitives['--sanity-container-3'], width: '100%'},
})

/**
 * Imported eagerly by `StudioErrorBoundary`: no chunk can load once the dev server is gone, and
 * the screen is small enough to ship in the production bundle, where it never renders.
 */
export function DevServerStoppedErrorScreen(): ReactNode {
  return (
    <StudioCard
      data-testid="studio-error-screen"
      data-error="Dev server stopped"
      overflow="auto"
      paddingY={[4, 5, 6, 7]}
      paddingX={4}
      tone="critical"
      xstyle={styles.screen}
    >
      <div {...stylex.props(styles.container)}>
        <VStack gap={5}>
          <Heading level={1} hasCapsize>
            {ERROR_TITLE}
          </Heading>

          <StudioCard border radius={2} overflow="auto" padding={4} tone="inherit">
            <VStack gap={5}>
              <Text type="body" as="div" color="inherit" hasCapsize>
                {ERROR_DESCRIPTION}
              </Text>
            </VStack>
          </StudioCard>
        </VStack>
      </div>
    </StudioCard>
  )
}
