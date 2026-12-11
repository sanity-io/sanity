import {type ReleaseDocument} from '@sanity/client'
import {Card} from '@sanity/ui'
import {type ReactNode} from 'react'
import {Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {activeASAPRelease} from '../../../../releases/__fixtures__/release.fixture'
import {type VersionInfoDocumentStub} from '../../../../releases/store/types'
import {type VariantSet} from '../../../machines/documentGroupInventoryMachine'
import {type CreateVariantBundleOption} from '../getAvailableBundles'
import {SelectBaseVersion} from '../SelectBaseVersion'
import {SelectBundle} from '../SelectBundle'

const NOOP = () => undefined
const GROUP_ID = 'story-document'

function version(
  id: string,
  system: Partial<VersionInfoDocumentStub['_system']> = {},
): VersionInfoDocumentStub {
  return {
    _id: id,
    _rev: 'rev',
    _createdAt: '2026-01-01T00:00:00.000Z',
    _updatedAt: '2026-01-01T00:00:00.000Z',
    _type: 'article',
    _system: {group: {_ref: GROUP_ID, _weak: true}, ...system},
  }
}

const PUBLISHED = version(GROUP_ID)
const DRAFT = version(`drafts.${GROUP_ID}`, {bundleId: 'drafts'})
const IN_RELEASE = version(`versions.${activeASAPRelease.name}.${GROUP_ID}`, {
  bundleId: activeASAPRelease.name,
  release: {_ref: activeASAPRelease._id, _weak: true},
})
const LONG_PUBLISHED = version('long-published', {
  variants: [{_ref: '_.variants.long', _key: 'long'}],
})

const SETS: VariantSet[] = [
  {
    key: 'published',
    name: 'Published',
    bundle: {type: 'perspective', perspective: 'published'},
    variants: [
      {id: PUBLISHED._id, name: 'Default', document: PUBLISHED},
      {
        id: LONG_PUBLISHED._id,
        name: 'Regional Marketing Launch plymouth New brand-z',
        document: LONG_PUBLISHED,
      },
    ],
  },
  {
    key: 'drafts',
    name: 'Draft',
    bundle: {type: 'perspective', perspective: 'drafts'},
    variants: [{id: DRAFT._id, name: 'Default', document: DRAFT}],
  },
  {
    key: activeASAPRelease.name,
    name: activeASAPRelease.metadata.title,
    bundle: {type: 'perspective', perspective: activeASAPRelease},
    variants: [{id: IN_RELEASE._id, name: 'Default', document: IN_RELEASE}],
  },
]

const RELEASES = new Map<string, ReleaseDocument>([[activeASAPRelease._id, activeASAPRelease]])

const DRAFTS_BUNDLE: CreateVariantBundleOption = {type: 'drafts'}
const ASAP_BUNDLE: CreateVariantBundleOption = {
  type: 'release',
  releaseId: activeASAPRelease._id,
  release: activeASAPRelease,
}
const BUNDLES: CreateVariantBundleOption[] = [DRAFTS_BUNDLE, ASAP_BUNDLE]

function Field({label, children}: {label: string; children: ReactNode}) {
  return (
    <VStack gap={2}>
      <Text muted size={1} weight="medium" as="div" trim={true}>
        {label}
      </Text>
      {children}
    </VStack>
  )
}

function BaseVersionField({
  value,
  disabled = false,
}: {
  value: VersionInfoDocumentStub | undefined
  disabled?: boolean
}) {
  return (
    <SelectBaseVersion
      sets={SETS}
      releases={RELEASES}
      value={value}
      onChange={NOOP}
      disabled={disabled}
    />
  )
}

function BundleField({
  value,
  draftsTaken = false,
  targetsPublished = false,
  disabled = false,
}: {
  value: CreateVariantBundleOption | undefined
  draftsTaken?: boolean
  targetsPublished?: boolean
  disabled?: boolean
}) {
  return (
    <SelectBundle
      bundles={draftsTaken ? [ASAP_BUNDLE] : BUNDLES}
      value={value}
      onChange={NOOP}
      disabled={disabled}
      draftsTaken={draftsTaken}
      targetsPublished={targetsPublished}
    />
  )
}

/**
 * Chromatic sentinel for the Create variant form fields that wrap the shared
 * picker: Start from (published / draft / release glyphs, truncated value,
 * empty, disabled) and Add to (drafts, a release, the empty hint, drafts
 * already taken, Published when drafts are off). Copy is studio-namespace.
 */
export function CreateVariantFieldsStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Card padding={4} style={{maxWidth: 360}}>
        <VStack gap={5}>
          <Field label="start from: published">
            <BaseVersionField value={PUBLISHED} />
          </Field>
          <Field label="start from: draft">
            <BaseVersionField value={DRAFT} />
          </Field>
          <Field label="start from: release">
            <BaseVersionField value={IN_RELEASE} />
          </Field>
          <Field label="start from: truncated">
            <BaseVersionField value={LONG_PUBLISHED} />
          </Field>
          <Field label="start from: empty">
            <BaseVersionField value={undefined} />
          </Field>
          <Field label="start from: disabled">
            <BaseVersionField value={PUBLISHED} disabled />
          </Field>
          <Field label="add to: drafts">
            <BundleField value={DRAFTS_BUNDLE} />
          </Field>
          <Field label="add to: release">
            <BundleField value={ASAP_BUNDLE} />
          </Field>
          <Field label="add to: empty">
            <BundleField value={undefined} />
          </Field>
          <Field label="add to: drafts taken">
            <BundleField value={ASAP_BUNDLE} draftsTaken />
          </Field>
          <Field label="add to: published (drafts off)">
            <BundleField value={DRAFTS_BUNDLE} targetsPublished />
          </Field>
        </VStack>
      </Card>
    </TestWrapper>
  )
}

/**
 * The Add to menu with Drafts listed but not pickable, so the subtitle that
 * says why is in the snapshot. Its own tall frame so constrainSize does not
 * collapse the list under a stack of closed fields.
 */
export function CreateVariantFieldsOpenStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Card padding={4} style={{width: 360, minHeight: 480}}>
        <BundleField value={ASAP_BUNDLE} draftsTaken />
      </Card>
    </TestWrapper>
  )
}
