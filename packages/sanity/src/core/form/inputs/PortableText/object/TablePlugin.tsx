import '@portabletext/plugin-table/ui/styles.css'

import {Switch} from '@astryxdesign/core/Switch'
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
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ThLargeIcon} from '@sanity/icons/ThLarge'
import {TrashIcon} from '@sanity/icons/Trash'
import * as stylex from '@stylexjs/stylex'
import {useId, useMemo} from 'react'

import {Menu} from '../../../../../ui-components/menu/Menu'
import {MenuDivider} from '../../../../../ui-components/menu/MenuDivider'
import {MenuButton} from '../../../../../ui-components/menuButton/MenuButton'
import {MenuItem} from '../../../../../ui-components/menuItem/MenuItem'
import {usePortal} from '../../../../astryx'
import {ContextMenuButton} from '../../../../components/contextMenuButton/ContextMenuButton'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useColorSchemeValue} from '../../../../studio/colorScheme'

const styles = stylex.create({
  headerToggle: {
    padding: primitives['--sanity-space-3'],
  },
})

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
      <style href="sanity-pte-table-header-weight" precedence="default">
        {HEADER_CELL_WEIGHT_CSS}
      </style>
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
  const scheme = useColorSchemeValue()

  return useMemo(
    () => ({
      '--pt-plugin-table-accent': semantic['--sanity-color-focus-ring'],
      '--pt-plugin-table-bg': semantic['--sanity-color-surface-default-bg'],
      '--pt-plugin-table-fg': semantic['--sanity-color-surface-default-fg'],
      '--pt-plugin-table-border': semantic['--sanity-color-surface-default-border'],
      '--pt-plugin-table-header-bg': semantic['--sanity-color-surface-default-muted-bg'],
      '--pt-plugin-table-header-weight': primitives['--sanity-font-text-weight-semibold'],
      '--pt-plugin-table-selected-bg': `color-mix(in srgb, ${semantic['--sanity-color-focus-ring']} ${
        scheme === 'dark' ? 16 : 8
      }%, transparent)`,
      '--pt-plugin-table-lane-bg': semantic['--sanity-color-surface-default-muted-bg'],
      '--pt-plugin-table-lane-bg-hover': semantic['--sanity-color-selectable-default-hovered-bg'],
      '--pt-plugin-table-lane-icon': semantic['--sanity-color-surface-default-icon'],
      '--pt-plugin-table-lane-icon-hover': semantic['--sanity-color-surface-default-fg'],
      '--pt-plugin-table-handle-rest': semantic['--sanity-color-surface-default-border'],
      '--pt-plugin-table-handle-bg': semantic['--sanity-color-surface-default-bg'],
      '--pt-plugin-table-handle-dots': semantic['--sanity-color-surface-default-icon'],
      '--pt-plugin-table-boundary-dot': semantic['--sanity-color-surface-default-border'],
      '--pt-plugin-table-trash-bg': semantic['--sanity-color-surface-default-fg'],
      '--pt-plugin-table-trash-fg': semantic['--sanity-color-surface-default-bg'],
      '--pt-plugin-table-danger': semantic['--sanity-color-solid-critical-enabled-bg'],
      '--pt-plugin-table-menu-bg': semantic['--sanity-color-surface-default-bg'],
      '--pt-plugin-table-menu-border': semantic['--sanity-color-surface-default-border'],
      '--pt-plugin-table-menu-hover': semantic['--sanity-color-selectable-default-hovered-bg'],
      '--pt-plugin-table-toggle-track': semantic['--sanity-color-surface-default-border'],
      '--pt-plugin-table-toggle-track-on': semantic['--sanity-color-focus-ring'],
      '--pt-plugin-table-toggle-knob': semantic['--sanity-color-surface-default-bg'],
      '--pt-plugin-table-scrollbar': semantic['--sanity-color-surface-default-border'],
      '--pt-plugin-table-scrollbar-hover': semantic['--sanity-color-surface-default-icon'],
      '--pt-plugin-table-radius': primitives['--sanity-radius-2'],
      '--pt-plugin-table-cell-padding': `${primitives['--sanity-space-2']} ${primitives['--sanity-space-3']}`,
      '--pt-plugin-table-font-family': primitives['--sanity-font-family-sans'],
    }),
    [scheme],
  )
}

// The plugin sets `font-weight` on the `<td>`, but the editor's text style sets its own weight and
// breaks the inheritance, so header text needs this rule.
const HEADER_CELL_WEIGHT_CSS = `
.pt-plugin-table td[data-pt-plugin-table-header] [data-ui='Text'] {
  font-weight: var(--pt-plugin-table-header-weight, 600);
}
`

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
          <div {...stylex.props(styles.headerToggle)}>
            <Switch
              label={t('inputs.portable-text.table.header-row')}
              onChange={props.onToggleHeader}
              value={props.hasHeader}
            />
          </div>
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
