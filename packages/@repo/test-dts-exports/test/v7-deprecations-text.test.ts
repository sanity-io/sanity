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
