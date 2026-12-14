import {type Role} from '@sanity/types'
import noop from 'lodash-es/noop.js'
import {Box, Text, VStack} from '@sanity/ui'

import {TestWrapper} from '../../../../test/browser/TestWrapper'
import {LocaleProvider} from '../../../core/i18n/components/LocaleProvider'
import {presentationUsEnglishLocaleBundle} from '../../i18n'
import {MissingPreviewAccessCard} from '../MissingPreviewAccessCard'

const FRAME_STYLE = {height: 240}

const VIEWER: Role = {name: 'viewer', title: 'Viewer'}
const CUSTOM_ROLE: Role = {name: 'custom-role', title: ''}

/**
 * Chromatic sentinel for Presentation's missing-preview-access chrome. The
 * card is a titled ErrorCard with a critical continue-without-drafts action
 * and role-aware copy via list format — a mix TypeScript will not catch,
 * and ErrorCard's own story does not import this wrapper. Roles are fixtures
 * (no live user).
 */
export function MissingPreviewAccessCardStory() {
  return (
    <TestWrapper i18nBundles={[presentationUsEnglishLocaleBundle]} schemaTypes={[]}>
      <LocaleProvider>
        <Box tone="default" padding={4}>
          <VStack gap={5}>
            <VStack gap={2}>
              <Text muted size={1} weight="medium" as="div" trim={true}>
                named roles
              </Text>
              <div style={FRAME_STYLE}>
                <MissingPreviewAccessCard onContinueAnyway={noop} roles={[VIEWER, CUSTOM_ROLE]} />
              </div>
            </VStack>
            <VStack gap={2}>
              <Text muted size={1} weight="medium" as="div" trim={true}>
                no roles
              </Text>
              <div style={FRAME_STYLE}>
                <MissingPreviewAccessCard onContinueAnyway={noop} roles={undefined} />
              </div>
            </VStack>
          </VStack>
        </Box>
      </LocaleProvider>
    </TestWrapper>
  )
}
