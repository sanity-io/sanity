import {Card} from '@sanity/ui'
import {Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {diffViewLocaleNamespace, diffViewUsEnglishLocaleBundle} from '../../i18n'
import {EmptyDiffViewPane} from '../EmptyDiffViewPane'
import {missingVersion} from '../EmptyDiffViewPane.css'

const FRAME_STYLE = {
  height: 280,
  display: 'grid',
  gridTemplateAreas: "'next-document'",
  gridTemplateRows: '1fr',
  border: '1px solid var(--card-border-color)',
} as const

function MissingVersionFixture() {
  const {t} = useTranslation(diffViewLocaleNamespace)
  return (
    <div style={FRAME_STYLE}>
      <div className={missingVersion}>
        <Text muted size={1} data-testid="diff-view-missing-version">
          {t('compare-versions.missing-version')}
        </Text>
      </div>
    </div>
  )
}

/**
 * Chromatic sentinel for the comparison-view empty next side and missing-version
 * chrome after the ui5 Text/Icon migration. The empty pane is the production
 * component. The missing-version fixture pins the shared centred layout class
 * with locale copy. Framed at a fixed height so flex centering is visible.
 * No live document or relative time.
 */
export function EmptyDiffViewPaneStory() {
  return (
    <TestWrapper i18nBundles={[diffViewUsEnglishLocaleBundle]} schemaTypes={[]}>
      <Card padding={4} style={{maxWidth: 560}}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              empty next side
            </Text>
            <div style={FRAME_STYLE}>
              <EmptyDiffViewPane />
            </div>
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              missing version
            </Text>
            <MissingVersionFixture />
          </VStack>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
