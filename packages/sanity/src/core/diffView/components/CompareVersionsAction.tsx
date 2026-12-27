import {TransferIcon} from '@sanity/icons/Transfer'

import {Button} from '../../../ui-components/button/Button'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {useDiffView} from '../hooks/useDiffView'
import {diffViewLocaleNamespace} from '../i18n'

/**
 * Shortcut to "Compare versions", rendered in the document group inventory header as an icon
 * button. Renders nothing when the document has no diff view, or it is disabled.
 *
 * @internal
 */
export function CompareVersionsAction() {
  const diffView = useDiffView()
  const {t} = useTranslation(diffViewLocaleNamespace)

  if (diffView === null) return null

  const title = t('compare-versions.menu-item.title')

  return (
    <Button
      aria-label={title}
      data-testid="document-group-inventory-compare-versions"
      disabled={typeof diffView.compareVersions === 'undefined'}
      icon={TransferIcon}
      mode="bleed"
      onClick={diffView.compareVersions}
      tooltipProps={{content: title}}
    />
  )
}
