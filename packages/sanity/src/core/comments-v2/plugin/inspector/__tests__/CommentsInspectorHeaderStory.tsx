import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../../astryx'
import {textStyles} from '../../../components/textStyles'
import {commentsUsEnglishLocaleBundle} from '../../../i18n'
import {CommentsInspectorHeader} from '../CommentsInspectorHeader'

const NOOP = () => undefined

const styles = stylex.create({
  frame: {
    maxWidth: '420px',
  },
})

/**
 * Chromatic sentinel for the comments-v2 inspector header. Title, bleed filter, and close sit in one row —
 * spacing and truncation TypeScript will not catch. Menus stay closed
 * (filter flyout is covered by ui-components MenuButton). Copy is
 * locale-fixture only.
 */
export function CommentsInspectorHeaderStory() {
  return (
    <TestWrapper i18nBundles={[commentsUsEnglishLocaleBundle]} schemaTypes={[]}>
      <StudioCard padding={4} xstyle={styles.frame}>
        <VStack gap={8}>
          <VStack gap={2}>
            <Text as="div" color="inherit" hasCapsize type="label" xstyle={textStyles.muted}>
              open
            </Text>
            <CommentsInspectorHeader
              mode="default"
              onClose={NOOP}
              onViewChange={NOOP}
              view="open"
            />
          </VStack>
          <VStack gap={2}>
            <Text as="div" color="inherit" hasCapsize type="label" xstyle={textStyles.muted}>
              resolved
            </Text>
            <CommentsInspectorHeader
              mode="default"
              onClose={NOOP}
              onViewChange={NOOP}
              view="resolved"
            />
          </VStack>
          <VStack gap={2}>
            <Text as="div" color="inherit" hasCapsize type="label" xstyle={textStyles.muted}>
              upsell
            </Text>
            <CommentsInspectorHeader mode="upsell" onClose={NOOP} onViewChange={NOOP} view="open" />
          </VStack>
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
