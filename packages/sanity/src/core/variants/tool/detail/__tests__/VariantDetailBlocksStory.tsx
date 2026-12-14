import {Flex} from '@sanity/ui'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {type Tool} from '../../../../config/types'
import {createMockVariant} from '../../../__fixtures__/createMockVariant'
import {variantsUsEnglishLocaleBundle} from '../../../i18n'
import {type SystemVariant} from '../../../types'
import {VariantDocumentsEmptyState} from '../VariantDocumentsEmptyState'
import {VariantTargeting, type VariantTargetingCondition} from '../VariantTargeting'

const SCHEMA_TYPES: [] = []
const EmptyTool = () => null

/** A Structure tool the studio renamed, so the empty state names it by its title. */
const CONTENT_TOOL: Tool = {
  name: 'content',
  title: 'Content',
  component: EmptyTool,
  __internalApplicationType: 'sanity/structure',
}
const WITH_STRUCTURE = {tools: [CONTENT_TOOL]}
const WITHOUT_STRUCTURE = {tools: []}

const VARIANT: SystemVariant = {
  ...createMockVariant('members'),
  metadata: {title: 'Members in the US', description: []},
}

const CONDITIONS: VariantTargetingCondition[] = [
  {name: 'audience', value: 'members'},
  {name: 'locale', value: 'en-US'},
]
const NO_CONDITIONS: VariantTargetingCondition[] = []

/**
 * The Targeting block of a variant definition's page: conditions as sentences joined by "and",
 * then the priority, and the variant type when the workspace has several. Also with no
 * conditions, which a definition can have when it targets everyone.
 */
export function VariantTargetingStory() {
  return (
    <TestWrapper i18nBundles={[variantsUsEnglishLocaleBundle]} schemaTypes={SCHEMA_TYPES}>
      <Flex flexDirection="column" gap={4}>
        <VariantTargeting conditions={CONDITIONS} priority={10} variantType="variant" />
        <VariantTargeting conditions={NO_CONDITIONS} priority={0} />
      </Flex>
    </TestWrapper>
  )
}

/**
 * What a definition without documents shows in place of its table: the guidance and the button
 * to the Structure tool, named by the tool's configured title.
 */
export function VariantDocumentsEmptyStateStory() {
  return (
    <TestWrapper
      i18nBundles={[variantsUsEnglishLocaleBundle]}
      schemaTypes={SCHEMA_TYPES}
      workspaceOptions={WITH_STRUCTURE}
    >
      <VariantDocumentsEmptyState variant={VARIANT} />
    </TestWrapper>
  )
}

/** The same empty state in a studio without a Structure tool: no tool named, no button. */
export function VariantDocumentsEmptyStateWithoutStructureStory() {
  return (
    <TestWrapper
      i18nBundles={[variantsUsEnglishLocaleBundle]}
      schemaTypes={SCHEMA_TYPES}
      workspaceOptions={WITHOUT_STRUCTURE}
    >
      <VariantDocumentsEmptyState variant={VARIANT} />
    </TestWrapper>
  )
}
