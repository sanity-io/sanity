import {TransferIcon} from '@sanity/icons/Transfer'
import {type DocumentInspector} from 'sanity'
import {type TFunction} from 'sanity/i18n'
import {describe, expect, test, vi} from 'vitest'

import {type CompareVersionsMenuItem} from '../../../../core/diffView/hooks/useCompareVersionsMenuItem'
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

const COMPARE_VERSIONS_ITEM: CompareVersionsMenuItem = {
  action: vi.fn(),
  disabled: false,
  icon: TransferIcon,
  title: 'Compare versions',
}

const INSPECT_INSPECTOR: DocumentInspector = {name: 'inspect', component: () => null}

function menuItems(compareVersionsItem: CompareVersionsMenuItem | null) {
  return getMenuItems({
    features: FEATURES,
    hasValue: true,
    inspectors: [INSPECT_INSPECTOR],
    inspectorMenuItems: {inspect: {title: 'Inspect'}},
    previewUrl: null,
    t,
    displayInlineChanges: false,
    compareVersionsItem,
  })
}

describe('getMenuItems', () => {
  test('lists Compare versions after Inspect and before Inline changes, with the inspectors', () => {
    const items = menuItems(COMPARE_VERSIONS_ITEM)

    expect(items.map((item) => item.title)).toEqual([
      'Inspect',
      'Compare versions',
      'toggle-inline-changes.menu-item.title',
    ])
    expect(items[1]).toEqual({...COMPARE_VERSIONS_ITEM, group: 'inspectors'})
  })

  test('leaves Compare versions out without a diff view', () => {
    expect(menuItems(null).map((item) => item.title)).not.toContain('Compare versions')
  })
})
