import {TransferIcon} from '@sanity/icons/Transfer'
import {type ComponentType, useMemo} from 'react'

import {useTranslation} from '../../i18n/hooks/useTranslation'
import {diffViewLocaleNamespace} from '../i18n'
import {useDiffView} from './useDiffView'

/**
 * The "Compare versions" item of a document's menu.
 *
 * @internal
 */
export interface CompareVersionsMenuItem {
  action: () => void
  disabled: false | {reason: string}
  icon: ComponentType
  title: string
}

const noop = () => {}

/**
 * The document's "Compare versions" menu item, from the diff view of the document being rendered.
 * `null` when the document has no diff view, or it is disabled, so the menu leaves it out.
 * Disabled with a reason when there is nothing to compare the document with.
 *
 * @internal
 */
export function useCompareVersionsMenuItem(): CompareVersionsMenuItem | null {
  const diffView = useDiffView()
  const {t} = useTranslation(diffViewLocaleNamespace)

  return useMemo(() => {
    if (diffView === null) return null

    const {compareVersions} = diffView

    return {
      action: compareVersions ?? noop,
      disabled:
        typeof compareVersions === 'undefined'
          ? {reason: t('compare-versions.menu-item.disabled-reason')}
          : false,
      icon: TransferIcon,
      title: t('compare-versions.menu-item.title'),
    }
  }, [diffView, t])
}
