import {type SchemaValidationProblemGroup} from '@sanity/types'
import {Box} from '@sanity/ui'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {SchemaProblemGroups} from '../SchemaProblemGroups'

const PROBLEM_GROUPS: SchemaValidationProblemGroup[] = [
  {
    path: [{kind: 'type', type: 'document', name: 'article'}],
    problems: [
      {
        severity: 'error',
        message: 'Field "title" is required but missing from the schema definition.',
      },
    ],
  },
  {
    path: [
      {kind: 'type', type: 'object', name: 'seo'},
      {kind: 'property', name: 'description'},
    ],
    problems: [
      {
        severity: 'warning',
        message: 'Deprecated preview.select.subtitle — use preview.select.media instead.',
        helpId: 'schema-deprecated-preview-subtitle',
      },
    ],
  },
]

/**
 * Chromatic sentinel for schema validation cards after the ui5 Box
 * migration. Critical vs caution tones sit next to Box icon/path padding;
 * a token drift here would hide boot-blocking schema errors. One problem
 * carries a `helpId` so the "View documentation" link row is captured too.
 * Messages and paths are fixtures (no live schema compile, no timestamps).
 */
export function SchemaProblemGroupsStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Box tone="default" padding={4} maxWidth="520px">
        <SchemaProblemGroups problemGroups={PROBLEM_GROUPS} />
      </Box>
    </TestWrapper>
  )
}
