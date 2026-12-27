import {describe, expectTypeOf, test} from 'vitest'

import {type useStudioPreference, type useStudioPreferenceList} from '../useStudioPreference'

type PreferenceKeyParam = Parameters<typeof useStudioPreference>[0]
type ListKeyParam = Parameters<typeof useStudioPreferenceList>[0]

describe('useStudioPreference', () => {
  test('takes keys stored per project', () => {
    expectTypeOf<'studio.timezone.input.doc.field'>().toExtend<PreferenceKeyParam>()
    expectTypeOf<'studio.timezone.content-releases'>().toExtend<PreferenceKeyParam>()
    expectTypeOf<'studio.structure-tool.layout.pane'>().toExtend<PreferenceKeyParam>()
  })

  test('rejects keys stored anywhere else, which can fail for reasons other than a missing project', () => {
    // Stored on the user alone
    expectTypeOf<'manage.pinned.projects'>().not.toExtend<PreferenceKeyParam>()
    // Stored per organization, whose ID can arrive after the first read
    expectTypeOf<'context.navigation'>().not.toExtend<PreferenceKeyParam>()
    // Only shared, so reading the user's own value is a mistake
    expectTypeOf<'dashboard.dashboard-2-org-opt-in'>().not.toExtend<PreferenceKeyParam>()
  })
})

describe('useStudioPreferenceList', () => {
  test('takes list keys stored per project', () => {
    expectTypeOf<'studio.vision-tool.saved-queries'>().toExtend<ListKeyParam>()
  })
})
