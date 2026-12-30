import {Card} from '@sanity/ui'
import noop from 'lodash-es/noop.js'
import {Flex} from 'ui5'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {commentsUsEnglishLocaleBundle} from '../../../i18n'
import {CommentsOnboardingPopover} from '../CommentsOnboardingPopover'

/**
 * Chromatic sentinel for the comments-v2 onboarding popover after the ui5
 * Text/Box/Flex/VStack swap: 280px body, header + body copy, primary dismiss.
 * `animate={false}` skips the Sanity UI popover enter; Chromatic delay covers
 * the 500ms CSS fade-in. Fixture copy only.
 */
export function CommentsOnboardingPopoverStory() {
  return (
    <TestWrapper i18nBundles={[commentsUsEnglishLocaleBundle]} schemaTypes={[]}>
      <Card padding={5} style={{minHeight: 240, minWidth: 520}}>
        <Flex>
          <CommentsOnboardingPopover animate={false} onDismiss={noop} open placement="right">
            <button type="button">Comments</button>
          </CommentsOnboardingPopover>
        </Flex>
      </Card>
    </TestWrapper>
  )
}
