import {JsonInspector} from '@rexxars/react-json-inspector'
import {Card, TabList, TabPanel, useTheme_v2 as useThemeV2} from '@sanity/ui'
import {type CSSProperties, useCallback, useDeferredValue} from 'react'
import {type DocumentInspectorProps} from 'sanity'
import {InspectInspectorValueContext} from 'sanity/_singletons'
import {useTranslation} from 'sanity/i18n'
import {Code, Flex} from 'ui5'

import {documentEditorLocaleNamespace} from '../../../core/i18n/localeNamespaces'
import {useStudioPreference} from '../../../core/store/preferences/useStudioPreference'
import {Tab} from '../../../ui-components/tab/Tab'
import {useDocumentEditor} from '../../hooks/useDocumentEditor'
import {DocumentInspectorHeader} from '../DocumentInspectorHeader'
import {VIEW_MODE_PARSED, VIEW_MODE_RAW, VIEW_MODES} from './constants'
import {FieldLinks} from './FieldLinks'
import {isExpanded, maybeSelectAll, select, toggleExpanded} from './helpers'
import {JSONInspectorWrapper} from './InspectInspector.styles'
import {InspectLineLabel} from './InspectLineLabel'
import {codeFontSizeVar, codeLineHeightVar, copyValueLayout} from './InspectLineLabel.css'
import {Search} from './Search'

const JSON_INSPECTOR_SEARCH_OPTIONS = {debounceTime: 200}
const JSON_INSPECTOR_FILTER_OPTIONS = {ignoreCase: true}

export function InspectInspector(props: DocumentInspectorProps) {
  const {onClose} = props
  const {displayed, paneKey, value} = useDocumentEditor()
  // The panel stays open while the document is edited: rendering the JSON must not hold up typing
  const inspectedValue = useDeferredValue(displayed || value)
  const idPrefix = `${paneKey}_inspect_`
  const {t} = useTranslation(documentEditorLocaleNamespace)
  const {font} = useThemeV2()
  const jsonInspectorStyle = {
    [codeFontSizeVar]: `${font.code.sizes[1].fontSize}px`,
    [codeLineHeightVar]: `${font.code.sizes[1].lineHeight}px`,
  } as CSSProperties

  const {value: viewModeId, set: setViewModeId} = useStudioPreference(
    'studio.structure-tool.inspect-view-mode',
  )
  const viewMode = VIEW_MODES.find((mode) => mode.id === viewModeId) ?? VIEW_MODE_PARSED

  const setParsedViewMode = useCallback(async () => {
    await setViewModeId(VIEW_MODE_PARSED.id)
  }, [setViewModeId])

  const setRawViewMode = useCallback(async () => {
    await setViewModeId(VIEW_MODE_RAW.id)
  }, [setViewModeId])

  return (
    <Flex flexDirection="column" height="100%" overflow="hidden">
      <DocumentInspectorHeader
        as="header"
        closeButtonLabel={t('document-inspector.close-button.aria-label')}
        flex="none"
        onClose={onClose}
        title={t('document-inspector.menu-item.title')}
      >
        <Card paddingBottom={2} paddingX={3}>
          <TabList gap={1}>
            <Tab
              aria-controls={`${idPrefix}tabpanel`}
              id={`${idPrefix}tab-${VIEW_MODE_PARSED.id}`}
              label={t(VIEW_MODE_PARSED.title)}
              onClick={setParsedViewMode}
              selected={viewMode === VIEW_MODE_PARSED}
            />
            <Tab
              aria-controls={`${idPrefix}tabpanel`}
              id={`${idPrefix}tab-${VIEW_MODE_RAW.id}`}
              label={t(VIEW_MODE_RAW.title)}
              onClick={setRawViewMode}
              selected={viewMode === VIEW_MODE_RAW}
            />
          </TabList>
        </Card>
      </DocumentInspectorHeader>

      <TabPanel
        aria-labelledby={`${idPrefix}tab-${viewMode.id}`}
        flex={1}
        id={`${idPrefix}tabpanel`}
        overflow="auto"
        padding={4}
        style={{outline: 'none'}}
      >
        {viewMode === VIEW_MODE_PARSED && (
          <JSONInspectorWrapper className={copyValueLayout} style={jsonInspectorStyle}>
            <InspectInspectorValueContext value={inspectedValue}>
              <FieldLinks>
                <JsonInspector
                  data={inspectedValue}
                  interactiveLabel={InspectLineLabel}
                  isExpanded={isExpanded}
                  onClick={toggleExpanded}
                  search={Search}
                  searchOptions={JSON_INSPECTOR_SEARCH_OPTIONS}
                  filterOptions={JSON_INSPECTOR_FILTER_OPTIONS}
                />
              </FieldLinks>
            </InspectInspectorValueContext>
          </JSONInspectorWrapper>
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
            {JSON.stringify(inspectedValue, null, 2)}
          </Code>
        )}
      </TabPanel>
    </Flex>
  )
}
