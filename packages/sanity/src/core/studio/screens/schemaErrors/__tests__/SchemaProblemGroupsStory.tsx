import {type SchemaValidationProblemGroup} from '@sanity/types'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../../astryx'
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
      <StudioCard padding={4} style={{maxWidth: 520}}>
        <SchemaProblemGroups problemGroups={PROBLEM_GROUPS} />
      </StudioCard>
    </TestWrapper>
  )
}
