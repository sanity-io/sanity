import {useI18nText} from '../../../core/i18n/hooks/useI18nText'
import {Pane} from '../../components/pane/Pane'
import {type BaseStructureToolPaneProps} from '../types'
import {ListPaneContent} from './ListPaneContent'
import {ListPaneHeader} from './ListPaneHeader'

type ListPaneProps = BaseStructureToolPaneProps<'list'>

/**
 * @internal
 */
export function ListPane(props: ListPaneProps) {
  const {childItemId, index, isActive, isSelected, pane, paneKey} = props

  const {
    currentMaxWidth = 350,
    defaultLayout,
    displayOptions,
    items,
    maxWidth = 640,
    menuItems,
    menuItemGroups,
    minWidth = 320,
  } = pane
  const showIcons = displayOptions?.showIcons !== false
  const {title} = useI18nText(pane)

  return (
    <Pane
      currentMaxWidth={currentMaxWidth}
      data-testid="structure-tool-list-pane"
      data-ui="ListPane"
      id={paneKey}
      maxWidth={maxWidth}
      minWidth={minWidth}
      selected={isSelected}
    >
      <ListPaneHeader
        index={index}
        menuItems={menuItems}
        menuItemGroups={menuItemGroups}
        title={title}
      />

      <ListPaneContent
        key={paneKey}
        childItemId={childItemId}
        isActive={isActive}
        items={items}
        layout={defaultLayout}
        showIcons={showIcons}
        title={title}
      />
    </Pane>
  )
}
