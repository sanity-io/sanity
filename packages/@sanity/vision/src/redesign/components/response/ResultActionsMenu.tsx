import {CodeIcon} from '@sanity/icons/Code'
import {DocumentSheetIcon} from '@sanity/icons/DocumentSheet'
import {EllipsisHorizontalIcon} from '@sanity/icons/EllipsisHorizontal'
import {JsonIcon} from '@sanity/icons/Json'
import {PackageIcon} from '@sanity/icons/Package'
import {useState} from 'react'
import {
  IconButton,
  Text,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
import {useTranslation} from 'sanity/i18n'

import {useVisionTelemetry} from '../../../__telemetry__/useVisionTelemetry'
import {visionLocaleNamespace} from '../../../i18n'
import {type VisionTab} from '../../store/types'
import * as styles from '../redesign.module.css'
import {VisionMenu, VisionMenuButton, VisionMenuDivider, VisionMenuItem} from '../VisionMenu'
import {downloadFile} from './downloadFile'
import {ExportTypesDialog, type TypesExportFormat} from './ExportTypesDialog'

export interface ResultActionsMenuProps {
  tab: VisionTab
  result: unknown
  hasResult: boolean
  /** Whether the shown result was fetched for the tab's current query and params */
  resultIsCurrent: boolean
  /** Builds the JSON file to download; the item is disabled without it */
  getJsonUrl: (() => string | undefined) | undefined
  /** Builds the CSV file to download; the item is disabled without it */
  getCsvUrl: (() => string | undefined) | undefined
  /** Why there is a result but no CSV file of it, shown under the disabled item */
  csvUnavailableHint?: string
  /** Called when the CSV file could not be built after all */
  onCsvUnavailable: () => void
}

/**
 * The "More actions" menu in the result panel's header: the result as a file, or types inferred
 * from it
 */
export function ResultActionsMenu({
  tab,
  result,
  hasResult,
  resultIsCurrent,
  getJsonUrl,
  getCsvUrl,
  csvUnavailableHint,
  onCsvUnavailable,
}: ResultActionsMenuProps) {
  const {t} = useTranslation(visionLocaleNamespace)
  const telemetry = useVisionTelemetry()
  const [exportFormat, setExportFormatState] = useState<TypesExportFormat | null>(null)

  const download = (
    format: 'json' | 'csv',
    getUrl: (() => string | undefined) | undefined,
    filename: string,
    onUnavailable?: () => void,
  ) => {
    const url = getUrl?.()
    if (!url) {
      onUnavailable?.()
      return
    }
    telemetry.resultExported(format)
    downloadFile(url, filename)
  }
  const setExportFormat = (format: TypesExportFormat | null) => {
    if (format) {
      telemetry.resultExported(format)
      telemetry.dialogOpened('export-result-types')
    }
    setExportFormatState(format)
  }

  // The item ellipsizes `text`, so the reason there is no CSV file is a child of the item
  const csvUnavailable = Boolean(csvUnavailableHint) && !getCsvUrl
  const moreActions = t('vision.result.more-actions')

  return (
    <>
      <VisionMenuButton
        button={
          <IconButton
            aria-label={moreActions}
            data-testid="vision-result-menu-button"
            icon={EllipsisHorizontalIcon}
            // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
            level="tertiary"
          />
        }
        menu={
          <VisionMenu data-testid="vision-result-menu">
            <VisionMenuItem
              data-testid="vision-export-json"
              disabled={!getJsonUrl}
              icon={JsonIcon}
              onClick={() => download('json', getJsonUrl, 'query-result.json')}
              text={t('vision.result.export-json')}
            />
            <VisionMenuItem
              data-testid="vision-export-csv"
              disabled={!getCsvUrl}
              icon={DocumentSheetIcon}
              onClick={() => download('csv', getCsvUrl, 'query-result.csv', onCsvUnavailable)}
              text={t('vision.result.export-csv')}
            >
              {csvUnavailable ? (
                <Text as="span" className={styles.exportUnavailableHint} muted size={1}>
                  {csvUnavailableHint}
                </Text>
              ) : null}
            </VisionMenuItem>
            <VisionMenuDivider />
            <VisionMenuItem
              data-testid="vision-export-typescript"
              icon={CodeIcon}
              onClick={() => setExportFormat('typescript')}
              text={t('vision.result.export-typescript')}
            />
            <VisionMenuItem
              data-testid="vision-export-zod"
              icon={PackageIcon}
              onClick={() => setExportFormat('zod')}
              text={t('vision.result.export-zod')}
            />
          </VisionMenu>
        }
        tooltip={moreActions}
      />
      {exportFormat && (
        <ExportTypesDialog
          format={exportFormat}
          hasResult={hasResult}
          onClose={() => setExportFormat(null)}
          result={result}
          resultIsCurrent={resultIsCurrent}
          tab={tab}
        />
      )}
    </>
  )
}
