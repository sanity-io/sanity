import {type TFunction} from 'sanity/i18n'
import {describe, expect, test, vi} from 'vitest'

import {type DiffViewContextValue} from '../../../../core/diffView/types/diffViewContext'
import {type StructureToolFeatures} from '../../../types'
import {getMenuItems} from '../menuItems'

const t = ((key: string) => key) as TFunction

const FEATURES: StructureToolFeatures = {
  backButton: false,
  resizablePanes: true,
  reviewChanges: true,
  splitPanes: true,
  splitViews: true,
}

function menuItems(diffView: DiffViewContextValue | null) {
  return getMenuItems({
    features: FEATURES,
    hasValue: true,
    inspectors: [],
    inspectorMenuItems: [],
    previewUrl: null,
    t,
    displayInlineChanges: false,
    diffView,
  })
}

describe('getMenuItems', () => {
  test('lists Compare versions after Inspect and before Inline changes', () => {
    const titles = menuItems({navigateDiffView: vi.fn(), compareVersions: vi.fn()}).map(
      (item) => item.title,
    )

    expect(titles).toEqual([
      'document-inspector.menu-item.title',
      'compare-versions.menu-item.title',
      'toggle-inline-changes.menu-item.title',
    ])
  })

  test('opens Compare versions from the diff view', () => {
    const compareVersions = vi.fn()
    const item = menuItems({navigateDiffView: vi.fn(), compareVersions}).find(
      (menuItem) => menuItem.title === 'compare-versions.menu-item.title',
    )

    expect(item?.disabled).toBe(false)
    if (typeof item?.action === 'function') item.action(undefined)
    expect(compareVersions).toHaveBeenCalledTimes(1)
  })

  test('disables Compare versions when there is nothing to compare with', () => {
    const item = menuItems({navigateDiffView: vi.fn(), compareVersions: undefined}).find(
      (menuItem) => menuItem.title === 'compare-versions.menu-item.title',
    )

    expect(item?.disabled).toEqual({reason: 'compare-versions.menu-item.disabled-reason'})
  })

  test('leaves Compare versions out without a diff view', () => {
    expect(menuItems(null).map((item) => item.title)).not.toContain(
      'compare-versions.menu-item.title',
    )
  })
})
