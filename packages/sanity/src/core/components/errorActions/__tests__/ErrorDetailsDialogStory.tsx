import {Card} from '@sanity/ui'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {ErrorDetailsDialog} from '../ErrorDetailsDialog'

const NOOP = () => undefined

const SCHEMA_TYPES: [] = []

// Plain object with a pinned stack so Chromatic does not capture VM file
// paths from `new Error()`. Matches the serializeError unit fixture shape.
const FIXTURE_ERROR = {
  message: 'Could not load document',
  name: 'Error',
  stack:
    'Error: Could not load document\n    at loadDocument (studio.js:1:1)\n    at mount (main.js:4:1)',
}

const EVENT_ID = 'evt_fixture_1'

/**
 * Chromatic sentinel for the crash-screen error details dialog after the
 * ui5 Box/Flex/Code migration. Uses the Sanity UI Dialog (not the
 * ui-components wrapper) because the production path cannot call
 * useTranslation. Copy is hardcoded English. Stack text is a fixture.
 */
export function ErrorDetailsDialogStory() {
  return (
    <TestWrapper schemaTypes={SCHEMA_TYPES}>
      <Card padding={4}>
        <ErrorDetailsDialog error={FIXTURE_ERROR} eventId={EVENT_ID} onClose={NOOP} />
      </Card>
    </TestWrapper>
  )
}
