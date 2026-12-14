import {SearchIcon} from '@sanity/icons/Search'
import {ThLargeIcon} from '@sanity/icons/ThLarge'
import {UlistIcon} from '@sanity/icons/Ulist'
import {type InsertMenuOptions, type SchemaType} from '@sanity/types'
import startCase from 'lodash-es/startCase.js'
import {useEffect, useReducer, useRef, useState, type ChangeEvent} from 'react'
import {isValidElementType} from 'react-is'
import {Box, Flex, Grid, Icon, type IconProps, Text} from '@sanity/ui'

import {Button} from '../ui-components/button/Button'
import {Menu} from '../ui-components/menu/Menu'
import {MenuItem, type MenuItemProps} from '../ui-components/menuItem/MenuItem'
import {SelectableCard} from '../ui-components/selectableCard/SelectableCard'
import {Tab} from '../ui-components/tab/Tab'
import {TabList} from '../ui-components/tabList/TabList'
import {TextInput} from '../ui-components/textInput/TextInput'
import {getSchemaTypeIcon} from './getSchemaTypeIcon'
import {
  headerWithOptions,
  tileIcon,
  tileImage,
  tileOutline,
  tilePlaceholder,
  tilePreview,
  tileTitle,
} from './InsertMenu.css'

type InsertMenuGroup = NonNullable<InsertMenuOptions['groups']>[number] & {selected: boolean}
type InsertMenuViews = NonNullable<InsertMenuOptions['views']>
type InsertMenuView = InsertMenuViews[number]

type InsertMenuEvent =
  | {type: 'toggle view'; name: InsertMenuView['name']}
  | {type: 'change query'; query: string}
  | {type: 'select group'; name: string | undefined}

type InsertMenuState = {
  query: string
  groups: Array<InsertMenuGroup>
  views: Array<InsertMenuViews[number] & {selected: boolean}>
}

function fullInsertMenuReducer(state: InsertMenuState, event: InsertMenuEvent): InsertMenuState {
  return {
    query: event.type === 'change query' ? event.query : state.query,
    groups:
      event.type === 'select group'
        ? state.groups.map((group) => ({...group, selected: event.name === group.name}))
        : state.groups,
    views:
      event.type === 'toggle view'
        ? state.views.map((view) => ({...view, selected: event.name === view.name}))
        : state.views,
  }
}

const ALL_ITEMS_GROUP_NAME = 'all-items'

/** @alpha */
export type InsertMenuProps = InsertMenuOptions & {
  schemaTypes: Array<SchemaType>
  onSelect: (schemaType: SchemaType) => void
  labels: {
    'insert-menu.filter.all-items': string
    'insert-menu.search.no-results': string
    'insert-menu.search.placeholder': string
    'insert-menu.toggle-grid-view.tooltip': string
    'insert-menu.toggle-list-view.tooltip': string
  }
}

/** @alpha */
export function InsertMenu(props: InsertMenuProps): React.JSX.Element {
  const showIcons = props.showIcons === undefined ? true : props.showIcons
  const showFilter =
    props.filter === undefined || props.filter === 'auto'
      ? props.schemaTypes.length > 5
      : props.filter
  const [state, send] = useReducer(fullInsertMenuReducer, {
    query: '',
    groups: props.groups
      ? [
          {
            name: ALL_ITEMS_GROUP_NAME,
            title: props.labels['insert-menu.filter.all-items'],
            selected: true,
          },
          ...props.groups.map((group) => ({...group, selected: false})),
        ]
      : [],
    views: (props.views ?? [{name: 'list'}]).map((view, index) => ({
      ...view,
      selected: index === 0,
    })),
  })
  const searchRef = useRef<HTMLInputElement>(null)
  // The popover shows after its content mounts, and a field in a hidden popover can't take focus,
  // so `autoFocus` would have no effect.
  useEffect(() => {
    searchRef.current?.focus()
  }, [])
  const filteredSchemaTypes = filterSchemaTypes(props.schemaTypes, state.query, state.groups)
  const selectedView = state.views.find((view) => view.selected)
  const showingFilterOrViews = showFilter || state.views.length > 1
  const showingTabs = state.groups && state.groups.length > 0
  const showingAnyOptions = showingFilterOrViews || showingTabs

  return (
    <Menu padding={0}>
      <Flex flexDirection="column" height="100%">
        <Box
          className={showingAnyOptions ? headerWithOptions : undefined}
          paddingBottom={showingAnyOptions ? 1 : undefined}
        >
          {/* filter and views button */}
          {showingFilterOrViews ? (
            <Flex
              flexBasis="auto"
              flexGrow={0}
              flexShrink={0}
              alignItems="center"
              paddingTop={1}
              paddingX={1}
              gap={1}
            >
              {showFilter ? (
                <Box flexBasis="0%" flexGrow={1}>
                  <TextInput
                    ref={searchRef}
                    border={false}
                    icon={SearchIcon}
                    onChange={(event: ChangeEvent<HTMLInputElement>) => {
                      send({type: 'change query', query: event.target.value})
                    }}
                    placeholder={props.labels['insert-menu.search.placeholder']}
                    value={state.query}
                  />
                </Box>
              ) : null}
              {state.views.length > 1 ? (
                <Box flexBasis="auto" flexGrow={0} flexShrink={0}>
                  <ViewToggle
                    views={state.views}
                    onToggle={(name) => {
                      send({type: 'toggle view', name})
                    }}
                    labels={props.labels}
                  />
                </Box>
              ) : null}
            </Flex>
          ) : null}

          {/* tabs */}
          {showingTabs ? (
            <Box paddingTop={1} paddingX={1}>
              <TabList gap={1}>
                {state.groups.map((group) => (
                  <Tab
                    id={`${group.name}-tab`}
                    aria-controls={`${group.name}-panel`}
                    key={group.name}
                    label={group.title ?? startCase(group.name)}
                    selected={group.selected}
                    onClick={() => {
                      send({type: 'select group', name: group.name})
                    }}
                  />
                ))}
              </TabList>
            </Box>
          ) : null}
        </Box>

        {/* results */}
        <Box padding={1}>
          {filteredSchemaTypes.length === 0 ? (
            <Box padding={2}>
              <Text muted size={1} as="div" trim={true}>
                {props.labels['insert-menu.search.no-results']}
              </Text>
            </Box>
          ) : !selectedView ? null : selectedView.name === 'grid' ? (
            <Grid
              alignItems="flex-start"
              flexBasis="0%"
              flexGrow={1}
              gap={1}
              gridAutoRows="auto"
              gridTemplateColumns="repeat(auto-fill, minmax(118px, 1fr))"
            >
              {filteredSchemaTypes.map((schemaType) => (
                <GridMenuItem
                  key={schemaType.name}
                  icon={showIcons ? getSchemaTypeIcon(schemaType) : undefined}
                  onClick={() => {
                    props.onSelect(schemaType)
                  }}
                  previewImageUrl={selectedView.previewImageUrl?.(schemaType.name)}
                  schemaType={schemaType}
                />
              ))}
            </Grid>
          ) : (
            <Flex flexBasis="0%" flexGrow={1} gap={1} flexDirection="column">
              {filteredSchemaTypes.map((schemaType) => (
                <MenuItem
                  key={schemaType.name}
                  icon={showIcons ? getSchemaTypeIcon(schemaType) : undefined}
                  onClick={() => {
                    props.onSelect(schemaType)
                  }}
                  text={schemaType.title ?? startCase(schemaType.name)}
                />
              ))}
            </Flex>
          )}
        </Box>
      </Flex>
    </Menu>
  )
}

const viewToggleIcon: Record<InsertMenuView['name'], React.ElementType> = {
  grid: ThLargeIcon,
  list: UlistIcon,
}

const viewToggleTooltip: Record<InsertMenuView['name'], keyof ViewToggleProps['labels']> = {
  grid: 'insert-menu.toggle-grid-view.tooltip',
  list: 'insert-menu.toggle-list-view.tooltip',
}

type ViewToggleProps = {
  views: InsertMenuState['views']
  onToggle: (viewName: InsertMenuView['name']) => void
  labels: Pick<
    InsertMenuProps['labels'],
    'insert-menu.toggle-grid-view.tooltip' | 'insert-menu.toggle-list-view.tooltip'
  >
}

function ViewToggle(props: ViewToggleProps) {
  const viewIndex = props.views.findIndex((view) => view.selected)
  const nextView = props.views[viewIndex + 1] ?? props.views[0]!

  return (
    <Button
      mode="bleed"
      icon={viewToggleIcon[nextView.name]}
      onClick={() => {
        props.onToggle(nextView.name)
      }}
      tooltipProps={{
        content: props.labels[viewToggleTooltip[nextView.name]],
        placement: 'top',
        portal: true,
      }}
    />
  )
}

type GridMenuItemProps = {
  onClick: () => void
  schemaType: SchemaType
  icon: MenuItemProps['icon']
  previewImageUrl: ReturnType<
    NonNullable<
      Extract<NonNullable<InsertMenuOptions['views']>[number], {name: 'grid'}>['previewImageUrl']
    >
  >
}

function GridMenuItem(props: GridMenuItemProps) {
  const [failedToLoad, setFailedToLoad] = useState(false)
  const IconComponent = props.icon
  const hasPreviewImage = Boolean(props.previewImageUrl) && !failedToLoad

  return (
    <SelectableCard
      as="button"
      onClick={props.onClick}
      overflow="hidden"
      padding={0}
      radius={2}
      role="menuitem"
      tabIndex={-1}
      type="button"
    >
      <Flex flexDirection="column" gap={1} padding={1}>
        <Box className={tilePreview} flexBasis="auto" flexGrow={0} flexShrink={0}>
          {isValidElementType(IconComponent) && !hasPreviewImage ? (
            <Flex alignItems="center" className={tilePlaceholder} justifyContent="center">
              <Icon className={tileIcon} size={1} muted icon={IconComponent as IconProps['icon']} />
            </Flex>
          ) : null}
          {hasPreviewImage ? (
            <img
              alt=""
              className={tileImage}
              src={props.previewImageUrl}
              onError={() => {
                setFailedToLoad(true)
              }}
            />
          ) : null}

          <div className={tileOutline} />
        </Box>
        <Box flexBasis="auto" flexGrow={0} flexShrink={0} paddingX={2} paddingY={1}>
          <Text className={tileTitle} size={1} weight="medium" as="div" trim={true}>
            {props.schemaType.title ?? props.schemaType.name}
          </Text>
        </Box>
      </Flex>
    </SelectableCard>
  )
}

function filterSchemaTypes(
  schemaTypes: Array<SchemaType>,
  query: string,
  groups: Array<InsertMenuGroup>,
) {
  return schemaTypes.filter(
    (schemaType) => passesGroupFilter(schemaType, groups) && passesQueryFilter(schemaType, query),
  )
}

function passesQueryFilter(schemaType: SchemaType, query: string) {
  const sanitizedQuery = query.trim().toLowerCase()

  return schemaType.title
    ? schemaType.title?.toLowerCase().includes(sanitizedQuery)
    : schemaType.name.includes(sanitizedQuery)
}

function passesGroupFilter(schemaType: SchemaType, groups: Array<InsertMenuGroup>) {
  const selectedGroup = groups.find((group) => group.selected)

  return selectedGroup
    ? selectedGroup.name === ALL_ITEMS_GROUP_NAME
      ? true
      : selectedGroup.of?.includes(schemaType.name)
    : true
}
