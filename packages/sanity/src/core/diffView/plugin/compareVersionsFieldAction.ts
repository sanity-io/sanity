import {TransferIcon} from '@sanity/icons/Transfer'

import {defineDocumentFieldAction} from '../../config/document/fieldActions/define'
import {defineActionItem} from '../../form/field/actions/define'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {useDiffView} from '../hooks/useDiffView'
import {diffViewLocaleNamespace} from '../i18n'

const noop = () => {}

/**
 * "Compare versions" in the document's context menu. A document field action, because those at
 * the document root are listed in that menu. It is hidden on every field, and wherever the
 * document has no diff view or it is disabled.
 *
 * The hook runs for every field, so it does nothing but read the diff view context.
 *
 * @internal
 */
export const compareVersionsFieldAction = defineDocumentFieldAction({
  name: 'compareVersions',
  useAction({path}) {
    const diffView = useDiffView()
    const {t} = useTranslation(diffViewLocaleNamespace)
    const compareVersions = diffView?.compareVersions

    return defineActionItem({
      type: 'action',
      hidden: path.length > 0 || diffView === null,
      icon: TransferIcon,
      title: t('compare-versions.menu-item.title'),
      disabled:
        typeof compareVersions === 'undefined'
          ? {reason: t('compare-versions.menu-item.disabled-reason')}
          : false,
      onAction: compareVersions ?? noop,
    })
  },
})
