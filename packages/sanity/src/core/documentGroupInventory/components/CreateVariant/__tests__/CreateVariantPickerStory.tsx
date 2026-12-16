import {PackageIcon} from '@sanity/icons/Package'
import {Card} from '@sanity/ui'
import {type ReactNode} from 'react'
import {Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {VariantMark} from '../../../../variants/components/VariantMark'
import {type SystemVariant} from '../../../../variants/types'
import {createVariantForm, createVariantFormRow, inventoryContainerName} from '../CreateVariant.css'
import {CreateVariantPicker, type CreateVariantPickerOption} from '../CreateVariantPicker'
import {SelectVariantDefinition} from '../SelectVariantDefinition'

const NOOP = () => undefined

const FILLED_ICON = <VariantMark fill="filled" size="row" />
const EMPTY_ICON = <VariantMark fill="outline" size="row" />

const NORDIC: CreateVariantPickerOption = {
  key: 'nordic',
  text: 'Nordic region',
  icon: FILLED_ICON,
}
const DANISH: CreateVariantPickerOption = {
  key: 'danish',
  text: 'Danish',
  icon: EMPTY_ICON,
}
const GERMAN: CreateVariantPickerOption = {
  key: 'german',
  text: 'German',
  icon: EMPTY_ICON,
}

const LONG_VALUE: CreateVariantPickerOption = {
  key: 'long',
  text: 'A wrapping variant name long enough to truncate in the select trigger',
  icon: FILLED_ICON,
}

function definition(id: `_.variants.${string}`, title: string): SystemVariant {
  return {
    _id: id,
    _type: 'system.variant',
    _rev: 'rev',
    _createdAt: '2026-01-01T00:00:00.000Z',
    _updatedAt: '2026-01-01T00:00:00.000Z',
    conditions: [],
    priority: 0,
    metadata: {title},
  }
}

const NORDIC_DEFINITION = definition('_.variants.nordic', 'Nordic region')
const DANISH_DEFINITION = definition('_.variants.danish', 'Danish')
const GERMAN_DEFINITION = definition('_.variants.german', 'German')

const INVENTORY_FRAME = {
  width: 480,
  containerName: inventoryContainerName,
  containerType: 'inline-size',
} as const

function Caption({children}: {children: ReactNode}) {
  return (
    <Text muted size={1} weight="medium" as="div" trim={true}>
      {children}
    </Text>
  )
}

function PickerRow({children}: {children: ReactNode}) {
  return (
    <div className={createVariantForm}>
      <div className={createVariantFormRow}>{children}</div>
    </div>
  )
}

/**
 * Chromatic sentinel for the create-variant picker after it started grouping
 * like the Variants menu: ui5 Flex/Box/Text on the label and select-like
 * trigger (value truncates, chevron sits at the end). Closed rows pin
 * trigger height. Fixture copy only. The open menu is a separate story so
 * the popover has room below the trigger (`constrainSize` + minHeight 0
 * otherwise collapses the list).
 */
export function CreateVariantPickerStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Card padding={4}>
        <VStack gap={5} style={INVENTORY_FRAME}>
          <VStack gap={2}>
            <Caption>filled trigger</Caption>
            <PickerRow>
              <CreateVariantPicker
                icon={PackageIcon}
                label="Variant"
                description="Who sees this variant"
                testId="create-variant-picker-filled"
                filterPlaceholder="Search…"
                leadingOptions={[NORDIC]}
                leadingLabel="Has variants"
                options={[DANISH, GERMAN]}
                optionsLabel="Other variants"
                value={NORDIC}
                onChange={NOOP}
                disabled={false}
              />
            </PickerRow>
          </VStack>
          <VStack gap={2}>
            <Caption>truncated trigger</Caption>
            <PickerRow>
              <CreateVariantPicker
                icon={PackageIcon}
                label="Variant"
                testId="create-variant-picker-truncated"
                filterPlaceholder="Search…"
                options={[LONG_VALUE, DANISH]}
                value={LONG_VALUE}
                onChange={NOOP}
                disabled={false}
              />
            </PickerRow>
          </VStack>
          <VStack gap={2}>
            <Caption>empty disabled</Caption>
            <PickerRow>
              <CreateVariantPicker
                icon={PackageIcon}
                label="Target"
                description="Where it lives"
                testId="create-variant-picker-empty"
                filterPlaceholder="Search…"
                options={[]}
                value={undefined}
                onChange={NOOP}
                disabled
              />
            </PickerRow>
          </VStack>
          <VStack gap={2}>
            <Caption>definition picker</Caption>
            <PickerRow>
              <SelectVariantDefinition
                variantDefinitions={[NORDIC_DEFINITION, DANISH_DEFINITION, GERMAN_DEFINITION]}
                existingVariantIds={new Set([NORDIC_DEFINITION._id])}
                value={NORDIC_DEFINITION}
                onChange={NOOP}
                disabled={false}
              />
            </PickerRow>
          </VStack>
        </VStack>
      </Card>
    </TestWrapper>
  )
}

/**
 * One picker at the top of a tall frame so `play` can open the grouped
 * menu without `constrainSize` collapsing the list.
 */
export function CreateVariantPickerOpenStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Card padding={4} style={{minHeight: 480}}>
        <VStack gap={2} style={INVENTORY_FRAME}>
          <Caption>open grouped menu</Caption>
          <PickerRow>
            <CreateVariantPicker
              icon={PackageIcon}
              label="Variant"
              description="Who sees this variant"
              testId="create-variant-picker-open"
              filterPlaceholder="Search…"
              leadingOptions={[NORDIC]}
              leadingLabel="Has variants"
              options={[DANISH, GERMAN]}
              optionsLabel="Other variants"
              value={NORDIC}
              onChange={NOOP}
              disabled={false}
            />
          </PickerRow>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
