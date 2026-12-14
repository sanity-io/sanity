import {Box, Flex} from '@sanity/ui'
import noop from 'lodash-es/noop.js'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {toneClassName} from '../../../../../ui-components/tones/tones'
import {type VariantConditionMap, type VariantConditions} from '../../../../config/types'
import {variantsUsEnglishLocaleBundle} from '../../../i18n'
import {type EditableSystemVariant} from '../../../types'
import {type NormalizedVariantConditionMap} from '../../../util/normalizeVariantConditions'
import {ConditionMappedRow} from '../ConditionMappedRow'
import {VariantForm} from '../VariantForm'

const SCHEMA_TYPES: [] = []
const EMPTY_CONDITIONS: VariantConditionMap[] = []

const STORY_VARIANT: EditableSystemVariant = {
  _id: '_.variants.story',
  _type: 'system.variant',
  conditions: [],
  priority: 0,
  metadata: {
    title: '',
    description: [],
  },
}

function failingConditionsResolver(): never {
  throw new Error('cdp unavailable')
}

function VariantFormErrorHarness(props: {conditions: VariantConditions}) {
  return (
    <TestWrapper
      betaFeatures={{
        variants: {enabled: true, types: {variant: {conditions: props.conditions}}},
      }}
      i18nBundles={[variantsUsEnglishLocaleBundle]}
      schemaTypes={SCHEMA_TYPES}
    >
      <Box className={toneClassName()} padding={4} style={{maxWidth: 480}}>
        <VariantForm
          onChange={noop}
          onConditionValidityChange={noop}
          onPriorityValidityChange={noop}
          value={STORY_VARIANT}
        />
      </Box>
    </TestWrapper>
  )
}

/**
 * Chromatic sentinel for the mapped-conditions error on the create/edit form
 * when `beta.variants.types.variant.conditions` is empty or all-invalid: critical copy,
 * no Retry. `useVariantConditions` first paints loading, so the CSF play
 * waits for the error before capture.
 */
export function InvalidVariantConditionsStory() {
  return <VariantFormErrorHarness conditions={EMPTY_CONDITIONS} />
}

/**
 * Chromatic sentinel for a retryable resolver failure on the same form:
 * load-error copy plus Retry. Same first-paint loading as the invalid-config
 * story; play waits for the error.
 */
export function FailedVariantConditionsStory() {
  return <VariantFormErrorHarness conditions={failingConditionsResolver} />
}

const TARGETING_CONDITIONS: VariantConditionMap[] = [
  {name: 'audience', title: 'Audience', values: [{value: 'members', title: 'Members'}, 'guests']},
  {name: 'locale', title: 'Locale', values: ['en-US', 'nb-NO']},
]

const TARGETING_VARIANT: EditableSystemVariant = {
  ...STORY_VARIANT,
  conditions: [
    {_key: 'audience', name: 'audience', value: 'members'},
    {_key: 'locale', name: 'locale', value: 'en-US'},
  ],
  // The widest value the priority field has to fit: negative, four digits and a decimal
  priority: -1000.5,
  metadata: {title: 'Members in the US', description: []},
}

function VariantFormTargetingHarness(props: {conditions?: VariantConditions}) {
  const {conditions} = props
  return (
    <TestWrapper
      betaFeatures={{
        variants: {enabled: true, types: {variant: conditions ? {conditions} : {}}},
      }}
      i18nBundles={[variantsUsEnglishLocaleBundle]}
      schemaTypes={SCHEMA_TYPES}
    >
      <Box className={toneClassName()} padding={4} style={{maxWidth: 480}}>
        <VariantForm
          onChange={noop}
          onConditionValidityChange={noop}
          onPriorityValidityChange={noop}
          value={TARGETING_VARIANT}
        />
      </Box>
    </TestWrapper>
  )
}

/**
 * The form's Targeting block with configured conditions: each row reads "[Audience] is
 * [Members]", the rows are joined by "and", and the priority closes the block as a sentence.
 */
export function MappedTargetingStory() {
  return <VariantFormTargetingHarness conditions={TARGETING_CONDITIONS} />
}

/** The same Targeting block with free-text conditions, typed into autocomplete inputs. */
export function FreeformTargetingStory() {
  return <VariantFormTargetingHarness />
}

const MAPPED_DEFINITIONS: NormalizedVariantConditionMap[] = [
  {
    name: 'audience',
    title: 'Audience',
    values: [
      {value: 'members', title: 'Members'},
      {value: 'guests', title: 'Guests'},
    ],
  },
  {name: 'locale', title: 'Locale', values: [{value: 'en-US', title: 'en-US'}]},
]
const NO_USED_KEYS: ReadonlySet<string> = new Set()

/**
 * One configured condition row in the states the form reaches only through stored data or
 * timing: chosen, empty, a stored value the configuration no longer lists, and still loading.
 */
export function ConditionMappedRowStatesStory() {
  return (
    <TestWrapper i18nBundles={[variantsUsEnglishLocaleBundle]} schemaTypes={SCHEMA_TYPES}>
      <Box className={toneClassName()} padding={4} style={{maxWidth: 480}}>
        <Flex flexDirection="column" gap={4}>
          <ConditionMappedRow
            definitions={MAPPED_DEFINITIONS}
            disableRemove={false}
            onRemove={noop}
            onSelectKey={noop}
            onSelectValue={noop}
            position={1}
            selectedKey="audience"
            selectedValue="members"
            usedKeys={NO_USED_KEYS}
          />
          <ConditionMappedRow
            definitions={MAPPED_DEFINITIONS}
            disableRemove
            onRemove={noop}
            onSelectKey={noop}
            onSelectValue={noop}
            position={2}
            selectedKey=""
            selectedValue=""
            usedKeys={NO_USED_KEYS}
          />
          <ConditionMappedRow
            definitions={MAPPED_DEFINITIONS}
            disableRemove={false}
            onRemove={noop}
            onSelectKey={noop}
            onSelectValue={noop}
            position={3}
            selectedKey="audience"
            selectedValue="staff"
            usedKeys={NO_USED_KEYS}
            valueError="Staff is no longer a configured value for Audience"
          />
          <ConditionMappedRow
            definitions={MAPPED_DEFINITIONS}
            disableRemove
            loading
            onRemove={noop}
            onSelectKey={noop}
            onSelectValue={noop}
            position={4}
            selectedKey=""
            selectedValue=""
            usedKeys={NO_USED_KEYS}
          />
        </Flex>
      </Box>
    </TestWrapper>
  )
}
