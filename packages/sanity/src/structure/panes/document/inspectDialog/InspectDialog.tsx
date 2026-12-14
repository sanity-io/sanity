import {JsonInspector} from '@rexxars/react-json-inspector'
import {type SanityDocument} from '@sanity/types'
import {useCallback} from 'react'
import {Translate, useTranslation} from 'sanity/i18n'
import {Box, Code, Flex} from '@sanity/ui'

import {Dialog} from '../../../../ui-components/dialog/Dialog'
import {Tab} from '../../../../ui-components/tab/Tab'
import {TabList} from '../../../../ui-components/tabList/TabList'
import {TabPanel} from '../../../../ui-components/tabPanel/TabPanel'
import {DocTitle} from '../../../components/DocTitle'
import {structureLocaleNamespace} from '../../../i18n'
import {useStructureToolSetting} from '../../../useStructureToolSetting'
import {useDocumentPane} from '../useDocumentPane'
import {VIEW_MODE_PARSED, VIEW_MODE_RAW, VIEW_MODES} from './constants'
import {isDocumentLike, isExpanded, maybeSelectAll, select, toggleExpanded} from './helpers'
import {jsonInspectorWrapper, tabPanel} from './InspectDialog.css'
import {Search} from './Search'

const JSON_INSPECTOR_SEARCH_OPTIONS = {debounceTime: 200}

interface InspectDialogProps {
  value: Partial<SanityDocument> | null
}

function DocumentTitle({document}: {children?: React.ReactNode; document?: unknown}) {
  if (!isDocumentLike(document)) return null
  return (
    <em>
      <DocTitle document={document} />
    </em>
  )
}

export function InspectDialog(props: InspectDialogProps) {
  const {value} = props
  const {onInspectClose, paneKey} = useDocumentPane()
  const dialogIdPrefix = `${paneKey}_inspect_`

  /* this creates a view mode (the default that it opens with is the parsed tab) that is saved based on the paneKey
  where the inspect dialog lives.
  This also means that when a page is loaded, the state of the tabs remains and doesn't revert to the pane tab */
  const [viewModeId, onViewModeChange] = useStructureToolSetting(
    'inspect-view-mode',
    null,
    'parsed',
  )

  /* based on the view mode it shows the right tab content */
  const viewMode = VIEW_MODES.find((mode) => mode.id === viewModeId) ?? VIEW_MODE_PARSED

  const setParsedViewMode = useCallback(async () => {
    await onViewModeChange(VIEW_MODE_PARSED.id)
  }, [onViewModeChange])

  const setRawViewMode = useCallback(async () => {
    await onViewModeChange(VIEW_MODE_RAW.id)
  }, [onViewModeChange])

  const {t} = useTranslation(structureLocaleNamespace)

  return (
    <Dialog
      bodyHeight="100%"
      id={`${dialogIdPrefix}dialog`}
      header={
        isDocumentLike(value) ? (
          <Translate
            t={t}
            i18nKey="document-inspector.dialog.title"
            components={{DocumentTitle}}
            componentProps={{document: value}}
          />
        ) : (
          <em>{t('document-inspector.dialog.title-no-value')}</em>
        )
      }
      onClose={onInspectClose}
      onClickOutside={onInspectClose}
      padding={false}
      width={2}
    >
      <Flex flexDirection="column" height="100%">
        <Box
          bottom={0}
          padding={3}
          paddingTop={0}
          position="sticky"
          shadow={1}
          tone="default"
          zIndex={3}
        >
          <TabList gap={1}>
            <Tab
              aria-controls={`${dialogIdPrefix}tabpanel`}
              id={`${dialogIdPrefix}tab-${VIEW_MODE_PARSED.id}`}
              label={t(VIEW_MODE_PARSED.title)}
              onClick={setParsedViewMode}
              selected={viewMode === VIEW_MODE_PARSED}
            />
            <Tab
              aria-controls={`${dialogIdPrefix}tabpanel`}
              id={`${dialogIdPrefix}tab-${VIEW_MODE_RAW.id}`}
              label={t(VIEW_MODE_RAW.title)}
              onClick={setRawViewMode}
              selected={viewMode === VIEW_MODE_RAW}
            />
          </TabList>
        </Box>

        <TabPanel
          aria-labelledby={`${dialogIdPrefix}tab-${viewMode.id}`}
          flex={1}
          id={`${dialogIdPrefix}tabpanel`}
          className={tabPanel}
          overflow="auto"
          padding={4}
        >
          {viewMode === VIEW_MODE_PARSED && (
            <div className={jsonInspectorWrapper}>
              <JsonInspector
                data={value}
                isExpanded={isExpanded}
                onClick={toggleExpanded}
                search={Search}
                searchOptions={JSON_INSPECTOR_SEARCH_OPTIONS}
                filterOptions={{ignoreCase: true}}
              />
            </div>
          )}

          {viewMode === VIEW_MODE_RAW && (
            <Code
              language="json"
              tabIndex={0}
              onKeyDown={maybeSelectAll}
              onDoubleClick={select}
              size={1}
              trim
            >
              {JSON.stringify(value, null, 2)}
            </Code>
          )}
        </TabPanel>
      </Flex>
    </Dialog>
  )
}
