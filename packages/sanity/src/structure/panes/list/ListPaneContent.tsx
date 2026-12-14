import {useCallback} from 'react'
import {type GeneralPreviewLayoutKey} from 'sanity'

import {CommandList} from '../../../core/components/commandList/CommandList'
import {type CommandListItemContext} from '../../../core/components/commandList/types'
import {useGetI18nText} from '../../../core/i18n/hooks/useGetI18nText'
import {useI18nText} from '../../../core/i18n/hooks/useI18nText'
import {Box, Text} from '../../../ui-kit'
import {paneCommandList} from '../../components/pane/PaneCommandList.css'
import {PaneContent} from '../../components/pane/PaneContent'
import {usePaneLayout} from '../../components/pane/usePaneLayout'
import {PaneItem} from '../../components/paneItem/PaneItem'
import {type PaneListItem, type PaneListItemDivider} from '../../types'
import {divider, dividerContainer, dividerTitle as dividerTitleClass} from './ListPaneContent.css'
import {getCountKey, useListPaneCounts} from './useListPaneCounts'

interface ListPaneContentProps {
  childItemId?: string
  isActive?: boolean
  items: (PaneListItem | PaneListItemDivider)[] | undefined
  layout?: GeneralPreviewLayoutKey
  showIcons: boolean
  title: string
}

interface DividerItemProps {
  item: PaneListItemDivider
}

function DividerItem({item}: DividerItemProps) {
  const {title: dividerTitle} = useI18nText(item)
  return (
    <Box className={dividerContainer}>
      <Text as="div" className={dividerTitleClass} muted size={1} trim={true} weight="semibold">
        {dividerTitle}
      </Text>

      <hr className={divider} />
    </Box>
  )
}

/**
 * @internal
 */
export function ListPaneContent(props: ListPaneContentProps) {
  const {childItemId, items, isActive, layout, showIcons, title} = props
  const {collapsed: layoutCollapsed} = usePaneLayout()
  // A collapsed layout shows only the active pane, so off-screen panes should not count.
  const paneVisible = layoutCollapsed === false || Boolean(isActive)
  const counts = useListPaneCounts(items ?? [], paneVisible)
  const getI18nText = useGetI18nText(
    items?.filter(
      (item): item is Exclude<typeof item, {type: 'divider'}> => item.type !== 'divider',
    ),
  )

  const getItemDisabled = useCallback(
    (itemIndex: number) => {
      return items?.find((_, i) => i === itemIndex)?.type === 'divider'
    },
    [items],
  )

  const shouldShowIconForItem = useCallback(
    (item: PaneListItem): boolean => {
      // Specific true/false on item should have precedence over list setting
      // If no item setting is defined, defer to the pane settings
      return item.displayOptions?.showIcon ?? showIcons ?? false
    },
    [showIcons],
  )

  const renderItem = useCallback(
    (item: PaneListItem | PaneListItemDivider, ctx: CommandListItemContext) => {
      const {virtualIndex: itemIndex} = ctx

      if (item.type === 'divider') {
        return (
          <Box key={`divider-${itemIndex}`} marginBottom={1}>
            {item.title ? <DividerItem item={item} /> : <hr className={divider} />}
          </Box>
        )
      }

      const pressed = !isActive && childItemId === item.id
      const selected = isActive && childItemId === item.id
      // If this is a document list item, pass on the ID and type,
      // otherwise leave it undefined to use the passed title and gang
      const value =
        item._id && item.schemaType
          ? {_id: item._id, _type: item.schemaType.name, title: item.title}
          : undefined

      return (
        <PaneItem
          key={item.id}
          count={item.count ? counts[getCountKey(item.id, item.count.type)] : undefined}
          icon={shouldShowIconForItem(item) ? item.icon : false}
          id={item.id}
          layout={layout}
          marginBottom={1}
          pressed={pressed}
          schemaType={item.schemaType}
          selected={selected}
          singletonDocumentId={item.singletonDocumentId}
          title={getI18nText(item).title}
          value={value}
        />
      )
    },
    [childItemId, counts, getI18nText, isActive, layout, shouldShowIconForItem],
  )

  return (
    <PaneContent overflow={layoutCollapsed ? 'hidden' : 'auto'}>
      {items && items.length > 0 && (
        <CommandList
          activeItemDataAttr="data-hovered"
          ariaLabel={title}
          canReceiveFocus
          className={paneCommandList}
          getItemDisabled={getItemDisabled}
          itemHeight={51}
          items={items}
          onlyShowSelectionWhenActive
          paddingBottom={1}
          paddingLeft={3}
          renderItem={renderItem}
          wrapAround={false}
        />
      )}
    </PaneContent>
  )
}
