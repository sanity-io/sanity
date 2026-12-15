import '@portabletext/plugin-table/ui/styles.css'

import {token} from '#styled-system/tokens'

import {type Container, type ContainerRenderProps} from '@portabletext/editor'
import {defineBehavior, raise} from '@portabletext/editor/behaviors'
import {BehaviorPlugin} from '@portabletext/editor/plugins'
import {defineTable, type TableContainers, type TableDefinition} from '@portabletext/plugin-table'
import {
  referenceContainers,
  Table,
  type TableMenuProps,
  type TableTokens,
} from '@portabletext/plugin-table/ui'
import {ThLargeIcon} from '@sanity/icons/ThLarge'
import {TrashIcon} from '@sanity/icons/Trash'
import {useId, useMemo} from 'react'

import {Menu} from '../../../../../ui-components/menu/Menu'
import {MenuButton} from '../../../../../ui-components/menuButton/MenuButton'
import {MenuItem} from '../../../../../ui-components/menuItem/MenuItem'
import {Flex, MenuDivider, Switch, Text, useKitTheme, usePortal} from '../../../../../ui-kit'
import {ContextMenuButton} from '../../../../components/contextMenuButton/ContextMenuButton'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useColorSchemeValue} from '../../../../studio/colorScheme'

const studioTableRender = (props: ContainerRenderProps) => <StudioTable {...props} />

/**
 * Merge consumer containers with the studio's defaults per role: consumer
 * type and field names win, omitted renders fall back to the studio's
 * table render (table role) or the reference renders (row and cell, which
 * resolve their table definition from the node they render, so they work
 * under renamed types).
 */
function resolveContainers(containers: TableContainers | undefined): TableContainers {
  const tableRole: Container = containers?.table ?? {
    kind: 'container',
    type: 'table',
    arrayField: 'rows',
  }
  return {
    table: {...tableRole, render: tableRole.render ?? studioTableRender},
    row: containers?.row
      ? {...containers.row, render: containers.row.render ?? referenceContainers.row?.render}
      : referenceContainers.row,
    cell: containers?.cell
      ? {...containers.cell, render: containers.cell.render ?? referenceContainers.cell?.render}
      : referenceContainers.cell,
  }
}

// Tables inserted from the insert menu have no rows yet. The guard also
// makes sure the raise below doesn't loop.
function createScaffoldBehaviors(table: TableDefinition, tableType: string, rowsField: string) {
  return [
    defineBehavior({
      on: 'insert.block',
      guard: ({event}) => {
        if (event.block._type !== tableType) {
          return false
        }
        const rows =
          rowsField in event.block ? (event.block as Record<string, unknown>)[rowsField] : undefined
        return !(Array.isArray(rows) && rows.length > 0)
      },
      actions: [
        ({event}) => [
          raise({
            ...event,
            block: {...event.block, ...table.createBlock({headerRows: 1})},
          }),
        ],
      ],
    }),
  ]
}

export function PortableTextTablePlugin(props: {containers?: TableContainers}): React.JSX.Element {
  const {containers} = props
  const {table, scaffoldBehaviors} = useMemo(() => {
    const resolved = resolveContainers(containers)
    const tableDefinition = defineTable({containers: resolved})
    return {
      table: tableDefinition,
      scaffoldBehaviors: createScaffoldBehaviors(
        tableDefinition,
        resolved.table!.type,
        resolved.table!.arrayField,
      ),
    }
  }, [containers])

  return (
    <>
      <table.Plugin />
      <BehaviorPlugin behaviors={scaffoldBehaviors} />
    </>
  )
}

// From the root portal the trash chips lose to any host layer wrapping
// the editor (a dialog) and paint beneath the table's own chrome, so they
// portal into the editor's stacking context instead.
function StudioTable(props: ContainerRenderProps): React.JSX.Element {
  const portal = usePortal()
  const {t} = useTranslation()
  const tokens = useTableTokens()
  return (
    <Table
      {...props}
      icons={tableIcons}
      portalElement={portal.elements?.editor ?? portal.element}
      tokens={tokens}
      labels={{
        'add-column': t('inputs.portable-text.table.add-column'),
        'add-row': t('inputs.portable-text.table.add-row'),
        'column-handle': t('inputs.portable-text.table.column-handle'),
        'delete-column': t('inputs.portable-text.table.delete-column'),
        'delete-row': t('inputs.portable-text.table.delete-row'),
        'insert-here': t('inputs.portable-text.table.insert-here'),
        'row-handle': t('inputs.portable-text.table.row-handle'),
      }}
      // Wrapped in JSX because the plugin calls `renderMenu` as a plain
      // function; a bare `StudioTableMenu` would run its hooks inside the
      // plugin's render.
      renderMenu={(menuProps) => <StudioTableMenu {...menuProps} />}
    />
  )
}

// The values ride the plugin's `tokens` prop, which applies them to the
// plugin's own elements including the portal layers, so each table
// instance carries its own set.
function useTableTokens(): TableTokens {
  const {font, radius, space} = useKitTheme()
  const scheme = useColorSchemeValue()

  return useMemo(
    () => ({
      '--pt-plugin-table-accent': 'var(--card-focus-ring-color)',
      '--pt-plugin-table-bg': 'var(--card-bg-color)',
      '--pt-plugin-table-fg': 'var(--card-fg-color)',
      '--pt-plugin-table-border': 'var(--card-border-color)',
      '--pt-plugin-table-header-bg': 'var(--card-muted-bg-color)',
      '--pt-plugin-table-header-weight': String(font.text.weights.semibold),
      '--pt-plugin-table-selected-bg': `color-mix(in srgb, var(--card-focus-ring-color) ${
        scheme === 'dark' ? 16 : 8
      }%, transparent)`,
      '--pt-plugin-table-lane-bg': 'var(--card-muted-bg-color)',
      '--pt-plugin-table-lane-bg-hover': token.var('colors.selectable.default.hovered.bg'),
      '--pt-plugin-table-lane-icon': 'var(--card-icon-color)',
      '--pt-plugin-table-lane-icon-hover': 'var(--card-fg-color)',
      '--pt-plugin-table-handle-rest': 'var(--card-border-color)',
      '--pt-plugin-table-handle-bg': 'var(--card-bg-color)',
      '--pt-plugin-table-handle-dots': 'var(--card-icon-color)',
      '--pt-plugin-table-boundary-dot': 'var(--card-border-color)',
      '--pt-plugin-table-trash-bg': 'var(--card-fg-color)',
      '--pt-plugin-table-trash-fg': 'var(--card-bg-color)',
      '--pt-plugin-table-danger': token.var('colors.solid.critical.enabled.bg'),
      '--pt-plugin-table-menu-bg': 'var(--card-bg-color)',
      '--pt-plugin-table-menu-border': 'var(--card-border-color)',
      '--pt-plugin-table-menu-hover': token.var('colors.selectable.default.hovered.bg'),
      '--pt-plugin-table-toggle-track': 'var(--card-border-color)',
      '--pt-plugin-table-toggle-track-on': 'var(--card-focus-ring-color)',
      '--pt-plugin-table-toggle-knob': 'var(--card-bg-color)',
      '--pt-plugin-table-scrollbar': 'var(--card-border-color)',
      '--pt-plugin-table-scrollbar-hover': 'var(--card-icon-color)',
      '--pt-plugin-table-radius': `${radius[2]}px`,
      '--pt-plugin-table-cell-padding': `${space[2]}px ${space[3]}px`,
      '--pt-plugin-table-font-family': font.family.sans,
    }),
    [font, radius, space, scheme],
  )
}

const tableIcons = {trash: <TrashIcon />}

function StudioTableMenu(props: TableMenuProps): React.JSX.Element {
  const {t} = useTranslation()
  // A portable text field can hold any number of tables, so the menu id
  // (which wires the button's aria attributes) must be per instance.
  const menuId = useId()
  return (
    <MenuButton
      id={menuId}
      button={
        <ContextMenuButton
          tooltipProps={{content: t('inputs.portable-text.table.menu-aria-label')}}
        />
      }
      menu={
        <Menu>
          <label style={{cursor: 'pointer'}}>
            <Flex alignItems="center" gap={3} padding={3}>
              <Switch checked={props.hasHeader} onChange={props.onToggleHeader} />
              <Text size={1} weight="medium" as="div" trim={true}>
                {t('inputs.portable-text.table.header-row')}
              </Text>
            </Flex>
          </label>
          <MenuDivider />
          <MenuItem
            icon={ThLargeIcon}
            onClick={props.onSelectTable}
            text={t('inputs.portable-text.table.select-table')}
          />
          <MenuDivider />
          <MenuItem
            icon={TrashIcon}
            onClick={props.onDeleteTable}
            text={t('inputs.portable-text.table.delete-table')}
            tone="critical"
          />
        </Menu>
      }
      onClose={() => props.onOpenChange(false)}
      onOpen={() => props.onOpenChange(true)}
      popover={{placement: 'bottom-end', portal: true}}
    />
  )
}
