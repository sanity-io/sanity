import {CodeIcon} from '@sanity/icons/Code'
import {EllipsisHorizontalIcon} from '@sanity/icons/EllipsisHorizontal'
import {PackageIcon} from '@sanity/icons/Package'
import {useCallback, useMemo, useState} from 'react'
import {IconButton} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
import {useTranslation} from 'sanity/i18n'

import {useVisionTelemetry} from '../../../__telemetry__/useVisionTelemetry'
import {visionLocaleNamespace} from '../../../i18n'
import {type VisionTab} from '../../store/types'
import {usePendingEdits} from '../../store/VisionActorContext'
import {findParamNames} from '../../util/paramInference'
import {type TypesExportFormat} from '../response/ExportTypesDialog'
import {VisionMenu, VisionMenuButton, VisionMenuItem} from '../VisionMenu'
import {ExportParamsTypesDialog} from './ExportParamsTypesDialog'

export interface ParamsActionsMenuProps {
  tab: VisionTab
  /** The params as they parse; empty while their JSON does not */
  params: Record<string, unknown>
}

/** The "More actions" menu next to Copy in the params toolbar: types for the query's params */
export function ParamsActionsMenu({tab, params}: ParamsActionsMenuProps) {
  const {t} = useTranslation(visionLocaleNamespace)
  const pendingEdits = usePendingEdits()
  const telemetry = useVisionTelemetry()
  const [exportFormat, setExportFormat] = useState<TypesExportFormat | null>(null)
  const hasParams = useMemo(() => findParamNames(tab.query).length > 0, [tab.query])
  const moreActions = t('vision.actions.more')
  const exportUnavailable = t('vision.params.export-unavailable')

  const openExport = useCallback(
    (format: TypesExportFormat) => {
      // A query edit still in the debounce is what the types are for
      pendingEdits.commit()
      telemetry.dialogOpened('export-params-types')
      setExportFormat(format)
    },
    [pendingEdits, telemetry],
  )

  return (
    <>
      <VisionMenuButton
        button={
          <IconButton
            aria-label={t('vision.params.actions')}
            data-testid="vision-params-menu-button"
            icon={EllipsisHorizontalIcon}
            // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
            level="tertiary"
          />
        }
        menu={
          <VisionMenu data-testid="vision-params-menu">
            <VisionMenuItem
              data-testid="vision-params-export-typescript"
              disabled={!hasParams}
              disabledReason={exportUnavailable}
              icon={CodeIcon}
              onClick={() => openExport('typescript')}
              text={t('vision.params.export-typescript')}
            />
            <VisionMenuItem
              data-testid="vision-params-export-zod"
              disabled={!hasParams}
              disabledReason={exportUnavailable}
              icon={PackageIcon}
              onClick={() => openExport('zod')}
              text={t('vision.params.export-zod')}
            />
          </VisionMenu>
        }
        tooltip={moreActions}
      />
      {exportFormat && (
        <ExportParamsTypesDialog
          format={exportFormat}
          onClose={() => setExportFormat(null)}
          params={params}
          query={tab.query}
        />
      )}
    </>
  )
}
