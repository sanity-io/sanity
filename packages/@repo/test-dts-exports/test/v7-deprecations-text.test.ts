import {describe, expect, test} from 'vitest'

import {movedTo} from '../export-rules/v6'
import {deprecationText} from '../v7-deprecations/text'

const surface = (entries: Record<string, string[]>) =>
  new Map(Object.entries(entries).map(([entry, names]) => [entry, new Set(names)]))
const byEntry = <T>(entries: Record<string, Record<string, T>>) =>
  new Map(Object.entries(entries).map(([entry, names]) => [entry, new Map(Object.entries(names))]))

describe('deprecationText', () => {
  const v7 = surface({
    'sanity': ['PreviewProps'],
    'sanity/i18n': ['LocaleResourceBundle'],
  })
  const messages = byEntry({
    'sanity': {
      LocaleResourceBundle:
        'Moved to `sanity/i18n`. Import `{LocaleResourceBundle}` from `sanity/i18n` instead of `sanity`.',
    },
    'sanity/presentation': {
      PreviewProps:
        'Removed in v7. The props of the preview pane are no longer exported; `sanity` exports an unrelated `PreviewProps` for document previews.',
    },
  })
  const textOf = (entry: string, name: string, v6Origin: string, v7Origins: object) =>
    deprecationText(
      messages.get(entry)?.get(name),
      movedTo(entry, name, v7, {
        v6Origins: byEntry({[entry]: {[name]: v6Origin}}),
        v7Origins: byEntry(v7Origins as Record<string, Record<string, string>>),
        messages,
      }),
    )

  test('names the entry v7 moved a declaration to', () => {
    expect(
      textOf('sanity', 'LocaleResourceBundle', 'packages/sanity/src/core/i18n/types.ts', {
        'sanity/i18n': {LocaleResourceBundle: 'packages/sanity/src/core/i18n/types.ts'},
      }),
    ).toBe(
      'Studio v7 moves this to `sanity/i18n`. Import `{LocaleResourceBundle}` from `sanity/i18n` instead of `sanity`.',
    )
  })

  test('gives a name v7 keeps only on sanity/_unstable-embedded or sanity/_singletons the removal text', () => {
    const v7Internal = surface({
      'sanity/_unstable-embedded': ['WorkspaceProvider'],
      'sanity/_singletons': ['FeedbackContext'],
    })
    const origins = byEntry({
      sanity: {
        WorkspaceProvider: 'packages/sanity/src/core/studio/workspace.tsx',
        FeedbackContext: 'packages/sanity/src/_singletons/context/FeedbackContext.ts',
      },
    })
    const evidence = {
      v6Origins: origins,
      v7Origins: byEntry({
        'sanity/_unstable-embedded': {
          WorkspaceProvider: 'packages/sanity/src/core/studio/workspace.tsx',
        },
        'sanity/_singletons': {
          FeedbackContext: 'packages/sanity/src/_singletons/context/FeedbackContext.ts',
        },
      }),
      messages: byEntry<string>({}),
    }
    expect(movedTo('sanity', 'WorkspaceProvider', v7Internal, evidence)).toEqual([])
    expect(movedTo('sanity', 'FeedbackContext', v7Internal, evidence)).toEqual([])
    expect(deprecationText('Removed in v7.', [])).toBe('Studio v7 removes this.')
  })

  test('says v7 renames a name, and keeps what the tombstone says about the replacement', () => {
    expect(
      deprecationText(
        'Renamed in v7. Each workspace is a single source now, so the type is named after it. `WorkspaceClientOptions` from `sanity` has the same options.',
        [],
      ),
    ).toBe(
      'Studio v7 renames this. Each workspace is a single source now, so the type is named after it. `WorkspaceClientOptions` from `sanity` has the same options.',
    )
    expect(deprecationText('Renamed in v7.', [])).toBe('Studio v7 renames this.')
  })

  test('names the package v7 moved a name to', () => {
    expect(
      deprecationText(
        'Moved to `@sanity/client/csm`. Import `{getDraftId}` from `@sanity/client/csm` instead of `sanity`.',
        [],
      ),
    ).toBe(
      'Studio v7 moves this to `@sanity/client/csm`. Import `{getDraftId}` from `@sanity/client/csm` instead of `sanity`.',
    )
  })

  test('gives a homonym another v7 entry exports the removal text', () => {
    expect(
      textOf(
        'sanity/presentation',
        'PreviewProps',
        'packages/sanity/src/presentation/preview/Preview.tsx',
        {
          sanity: {PreviewProps: 'packages/sanity/src/core/components/previews/types.ts'},
        },
      ),
    ).toBe(
      'Studio v7 removes this. The props of the preview pane are no longer exported; `sanity` exports an unrelated `PreviewProps` for document previews.',
    )
  })
})
