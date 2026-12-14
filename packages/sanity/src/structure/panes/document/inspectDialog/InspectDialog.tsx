import {CodeBlock} from '@astryxdesign/core/CodeBlock'
import {TabList} from '@astryxdesign/core/TabList'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {JsonInspector} from '@rexxars/react-json-inspector'
import {type SanityDocument} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {useCallback} from 'react'
import {Translate, useTranslation} from 'sanity/i18n'

import {StudioCard} from '../../../../core/astryx'
import {Dialog} from '../../../../ui-components/dialog/Dialog'
import {Tab} from '../../../../ui-components/tab/Tab'
import {DocTitle} from '../../../components/DocTitle'
import {structureLocaleNamespace} from '../../../i18n'
import {useStructureToolSetting} from '../../../useStructureToolSetting'
import {useDocumentPane} from '../useDocumentPane'
import {VIEW_MODE_PARSED, VIEW_MODE_RAW, VIEW_MODES} from './constants'
import {isDocumentLike, isExpanded, maybeSelectAll, select, toggleExpanded} from './helpers'
import {JSONInspectorWrapper} from './InspectDialog.styles'
import {Search} from './Search'

const NOOP = () => {}

const styles = stylex.create({
  tabs: {
    bottom: 0,
    position: 'sticky',
    zIndex: 3,
  },
  panel: {
    flex: 1,
    outline: 'none',
    overflow: 'auto',
    padding: primitives['--sanity-space-4'],
  },
})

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
      <VStack height="100%">
        <StudioCard padding={3} paddingTop={0} shadow={1} xstyle={styles.tabs}>
          <TabList role="tablist" value={`${dialogIdPrefix}tab-${viewMode.id}`} onChange={NOOP}>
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
        </StudioCard>

        <div
          {...stylex.props(styles.panel)}
          aria-labelledby={`${dialogIdPrefix}tab-${viewMode.id}`}
          id={`${dialogIdPrefix}tabpanel`}
          role="tabpanel"
        >
          {viewMode === VIEW_MODE_PARSED && (
            <JSONInspectorWrapper>
              <JsonInspector
                data={value}
                isExpanded={isExpanded}
                onClick={toggleExpanded}
                search={Search}
                searchOptions={JSON_INSPECTOR_SEARCH_OPTIONS}
                filterOptions={{ignoreCase: true}}
              />
            </JSONInspectorWrapper>
          )}

          {viewMode === VIEW_MODE_RAW && (
            <CodeBlock
              code={JSON.stringify(value, null, 2)}
              container="section"
              hasCopyButton={false}
              hasLanguageLabel={false}
              language="json"
              onDoubleClick={select}
              onKeyDown={maybeSelectAll}
              size="sm"
              tabIndex={0}
              width="100%"
            />
          )}
        </div>
      </VStack>
    </Dialog>
  )
}
