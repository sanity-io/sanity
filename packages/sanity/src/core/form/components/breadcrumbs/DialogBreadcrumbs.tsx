import {Badge} from '@astryxdesign/core/Badge'
import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {useTelemetry} from '@sanity/telemetry/react'
import {isKeySegment, type Path, type SchemaType} from '@sanity/types'
import {isEqual} from '@sanity/util/paths'
import * as stylex from '@stylexjs/stylex'
import {
  type PropsWithChildren,
  useCallback,
  use,
  useMemo,
  useState,
  type RefAttributes,
} from 'react'
import {EnhancedObjectDialogScrollContext} from 'sanity/_singletons'

import {Menu} from '../../../../ui-components/menu/Menu'
import {MenuButton} from '../../../../ui-components/menuButton/MenuButton'
import {MenuItem} from '../../../../ui-components/menuItem/MenuItem'
import {useElementSize} from '../../../astryx'
import {useFormValue} from '../../contexts/FormValue'
import {useBreadcrumbPreview} from '../../hooks/useBreadcrumbPreview'
import {useBreadcrumbSiblingInfo} from '../../hooks/useBreadcrumbSiblingInfo'
import {useFormCallbacks} from '../../studio/contexts/FormCallbacks'
import {NestedObjectOpened} from '../../studio/tree-editing/__telemetry__/nestedObjects.telemetry'
import {shouldBeInBreadcrumb} from '../../studio/tree-editing/utils/build-tree-editing-state/utils'
import {useFormBuilder} from '../../useFormBuilder'

const MAX_LENGTH = 5
const SEPARATOR = '/'

/**
 * The styles of a crumb. The Presentation document breadcrumb applies them to its own crumbs, and
 * `press` to the interactive element that wraps a `BreadcrumbItemContent`.
 *
 * @internal
 */
export const breadcrumbItemStyles = stylex.create({
  // Caps a crumb so a long title ellipsizes instead of pushing its siblings out.
  item: {
    maxWidth: '250px',
    minWidth: 0,
    width: 'fit-content',
  },
  // The interactive element has no hover state of its own, so the surface inside it shows the hover
  // feedback the breadcrumbs had as bleed buttons, through this custom property.
  press: {
    '--breadcrumb-surface-bg': {
      'default': 'transparent',
      ':hover': semantic['--sanity-color-bleed-default-hovered-bg'],
    },
    'appearance': 'none',
    'backgroundColor': 'transparent',
    'backgroundImage': 'none',
    'borderWidth': 0,
    'color': 'inherit',
    'cursor': 'default',
    'display': 'block',
    'font': 'inherit',
    'margin': 0,
    'maxWidth': '100%',
    'padding': 0,
    'textAlign': 'inherit',
  },
})

const styles = stylex.create({
  root: {
    alignItems: 'center',
    flexWrap: 'nowrap',
    minWidth: 0,
    overflow: 'hidden',
    width: '100%',
  },
  inline: {
    alignItems: 'center',
    display: 'flex',
    flexWrap: 'wrap',
  },
  inlineLast: {
    flex: 1,
    minWidth: 0,
  },
  inlineShrink: {
    minWidth: 0,
  },
  surface: {
    backgroundColor: 'var(--breadcrumb-surface-bg, transparent)',
    borderRadius: primitives['--sanity-radius-2'],
    padding: primitives['--sanity-space-1'],
  },
  surfaceContent: {
    alignItems: 'center',
    display: 'flex',
    minWidth: 0,
  },
  badge: {
    flexBasis: 'auto',
    flexGrow: 0,
    flexShrink: 0,
  },
  title: {
    minWidth: 0,
    overflow: 'hidden',
    padding: primitives['--sanity-space-1'],
  },
  capitalize: {
    textTransform: 'capitalize',
  },
  // A bleed button with no more padding than the dots need
  overflowButton: {
    appearance: 'none',
    backgroundColor: {
      'default': 'transparent',
      ':hover': semantic['--sanity-color-bleed-default-hovered-bg'],
      ':active': semantic['--sanity-color-bleed-default-pressed-bg'],
    },
    borderRadius: primitives['--sanity-radius-2'],
    borderWidth: 0,
    color: semantic['--sanity-color-bleed-default-enabled-fg'],
    cursor: 'default',
    font: 'inherit',
    maxHeight: '1rem',
    minWidth: '2ch',
    overflow: 'hidden',
    padding: primitives['--sanity-space-1'],
    boxShadow: {
      'default': null,
      ':focus-visible': `inset 0 0 0 ${semantic['--sanity-focus-ring-width']} ${semantic['--sanity-color-focus-ring']}`,
    },
    outline: 'none',
  },
  menuItemContent: {
    alignItems: 'center',
    display: 'flex',
    maxWidth: '250px',
    minWidth: 0,
  },
  menuItemTitle: {
    minWidth: 0,
    overflow: 'hidden',
    paddingBlock: primitives['--sanity-space-1'],
  },
  menuItemTitleAfterBadge: {
    paddingLeft: primitives['--sanity-space-1'],
  },
})

interface DialogBreadcrumbsProps {
  currentPath?: Path
  /** Callback to navigate to a path, updating the form path and cleaning up the dialog stack. */
  onNavigate?: (path: Path) => void
  /** Callback to differentiate between closing all dialogs and closing the top dialog. Used when navigating above all dialog levels. */
  onClose?: (closeAll?: boolean) => void
}

interface BreadcrumbItemData {
  path: Path
}

type BreadcrumbItem = BreadcrumbItemData | BreadcrumbItemData[]

export function SeparatorItem(props: PropsWithChildren & RefAttributes<HTMLDivElement>) {
  const {ref, children} = props

  return (
    <div ref={ref}>
      <Text type="supporting" display="block" hasCapsize>
        {children}
      </Text>
    </div>
  )
}

/**
 * The crumb surface shared by the dialog breadcrumbs and the Presentation document
 * breadcrumb. The caller wraps it in the interactive element, if the crumb has one.
 */
export function BreadcrumbItemContent({
  title,
  isSelected = false,
  index,
  capitalize = true,
}: {
  title?: string
  isSelected?: boolean
  /** Position among array siblings; shown as the `#n` badge when given. */
  index?: number
  /** Field titles are capitalized; user-authored titles such as document names must not be. */
  capitalize?: boolean
}) {
  return (
    <div {...stylex.props(styles.surface)}>
      <div {...stylex.props(styles.surfaceContent)}>
        {index !== undefined && (
          <div {...stylex.props(styles.badge)}>
            <Badge label={`#${index}`} />
          </div>
        )}
        <div {...stylex.props(styles.title)}>
          <Text
            type="supporting"
            color={isSelected ? 'primary' : 'secondary'}
            weight={isSelected ? 'bold' : 'medium'}
            maxLines={1}
            hasTruncateTooltip={false}
            hasCapsize
            xstyle={capitalize ? styles.capitalize : undefined}
          >
            {title}
          </Text>
        </div>
      </div>
    </div>
  )
}

/**
 * Individual breadcrumb button that fetches its own preview.
 * Used for inline breadcrumb items.
 */
function BreadcrumbButton({
  itemPath,
  documentSchemaType,
  documentValue,
  currentPath,
  isSelected = false,
  onPathSelect,
}: {
  itemPath: Path
  documentSchemaType: SchemaType
  documentValue: unknown
  currentPath?: Path
  isSelected?: boolean
  onPathSelect: (path: Path) => void
}) {
  const title = useBreadcrumbPreview(itemPath, documentSchemaType, documentValue, currentPath)
  const siblingInfo = useBreadcrumbSiblingInfo(itemPath, documentSchemaType, documentValue)
  const telemetry = useTelemetry()

  const handleClick = useCallback(() => {
    onPathSelect(itemPath)
    telemetry.log(NestedObjectOpened, {
      path: 'breadcrumb',
    })
  }, [onPathSelect, itemPath, telemetry])

  return (
    <div {...stylex.props(breadcrumbItemStyles.item)}>
      <button
        type="button"
        {...stylex.props(breadcrumbItemStyles.press)}
        onClick={handleClick}
        title={title}
        aria-label={title}
        aria-current={isSelected ? 'location' : false}
        data-testid={`breadcrumb-item-${title?.toLowerCase().replace(/ /g, '-')}`}
      >
        <BreadcrumbItemContent title={title} isSelected={isSelected} index={siblingInfo?.index} />
      </button>
    </div>
  )
}

/**
 * Menu item version of breadcrumb for overflow dropdown.
 * Uses sanity-ui MenuItem for proper keyboard navigation within Menu.
 */
function BreadcrumbMenuItem({
  itemPath,
  documentSchemaType,
  documentValue,
  currentPath,
  onPathSelect,
}: {
  itemPath: Path
  documentSchemaType: SchemaType
  documentValue: unknown
  currentPath?: Path
  onPathSelect: (path: Path) => void
}) {
  const title = useBreadcrumbPreview(itemPath, documentSchemaType, documentValue, currentPath)
  const siblingInfo = useBreadcrumbSiblingInfo(itemPath, documentSchemaType, documentValue)

  const handleClick = useCallback(() => {
    onPathSelect(itemPath)
  }, [onPathSelect, itemPath])

  return (
    <MenuItem
      onClick={handleClick}
      renderMenuItem={() => (
        <div {...stylex.props(styles.menuItemContent)}>
          {siblingInfo && <Badge label={`#${siblingInfo.index}`} />}
          <div
            {...stylex.props(
              styles.menuItemTitle,
              siblingInfo?.index ? styles.menuItemTitleAfterBadge : undefined,
            )}
            title={title}
          >
            <Text
              type="supporting"
              color="inherit"
              maxLines={1}
              hasTruncateTooltip={false}
              hasCapsize
              xstyle={styles.capitalize}
            >
              {title}
            </Text>
          </div>
        </div>
      )}
    />
  )
}

/**
 * Breadcrumbs component that builds navigation from a Path.
 * Shows each path segment as a clickable breadcrumb with preview titles.
 * Collapses middle items into a "..." menu when there are too many.
 */
export function DialogBreadcrumbs({
  currentPath,
  onNavigate,
  onClose,
}: DialogBreadcrumbsProps): React.JSX.Element | null {
  const {onPathFocus, onPathOpen} = useFormCallbacks()
  const scrollToTop = use(EnhancedObjectDialogScrollContext)
  const {schemaType: documentSchemaType} = useFormBuilder()
  const documentValue = useFormValue([])
  const [rootElement, setRootElement] = useState<HTMLElement | null>(null)
  const size = useElementSize(rootElement)

  // Use onNavigate (which updates both the form path and dialog stack) when available,
  // falling back to raw onPathOpen for backwards compatibility.
  const navigate = onNavigate ?? onPathOpen

  const handlePathSelect = useCallback(
    (path: Path) => {
      const lastSegment = path[path.length - 1]

      // An array item breadcrumb is the title of the dialog that edits the item:
      // show that dialog, scrolled to the top.
      if (isKeySegment(lastSegment)) {
        if (!currentPath || !isEqual(path, currentPath)) {
          navigate(path)
        }
        scrollToTop?.(path)
        return
      }

      // Stands for the annotation it edits (the breadcrumb shows the annotated text), not
      // for a field the user can focus.
      if (lastSegment === 'markDefs') {
        navigate(path)
        return
      }

      // A field breadcrumb shows the dialog the field is in, scrolled to the field, and
      // moves focus onto it. A top-level field is in the document form, above every dialog.
      if (path.length === 1) {
        onClose?.(true)
      } else {
        navigate(path)
      }
      onPathFocus(path)
    },
    [navigate, onClose, onPathFocus, scrollToTop, currentPath],
  )

  // Calculate max visible items based on container width
  const maxLength = useMemo(() => {
    const w = size?.border.width
    if (!w) return MAX_LENGTH
    if (w < 500) return 5
    if (w < 700) return 6
    return MAX_LENGTH
  }, [size?.border.width])

  // Build raw breadcrumb items from the path (only key segments = array items)
  // Also filter out PTE blocks (blocks with span children)
  const rawItems: BreadcrumbItemData[] = useMemo(() => {
    if (!currentPath || currentPath.length === 0) {
      return []
    }

    const result: BreadcrumbItemData[] = []

    currentPath.forEach((segment, index) => {
      // Only include key segments (array items)
      const itemPath = currentPath.slice(0, index + 1)
      // Use shouldBeInBreadcrumb to filter out PTE blocks
      if (shouldBeInBreadcrumb(itemPath, currentPath, documentValue)) {
        result.push({
          path: itemPath,
        })
      }
    })

    return result
  }, [currentPath, documentValue])

  // Collapse middle items if too many
  const items: BreadcrumbItem[] = useMemo(() => {
    const len = rawItems.length + 1 // +1 for the root field name
    const availableSlots = maxLength - 1
    const beforeLength = Math.ceil(availableSlots / 2)
    const afterLength = Math.floor(availableSlots / 2)

    if (maxLength && len > maxLength) {
      return [
        ...rawItems.slice(0, beforeLength - 1),
        rawItems.slice(beforeLength - 1, rawItems.length - afterLength),
        ...rawItems.slice(rawItems.length - afterLength),
      ]
    }

    return rawItems
  }, [rawItems, maxLength])

  if (!currentPath || currentPath.length === 0) {
    return null
  }

  const nodes = items.map((item, index) => {
    const key = `breadcrumb-${index}`
    const showSeparator = index < items.length - 1

    // Collapsed items - render as "..." menu
    if (Array.isArray(item)) {
      return (
        <div key={key} {...stylex.props(styles.inline)}>
          <MenuButton
            id="breadcrumb-overflow-menu-button"
            button={
              <button type="button" {...stylex.props(styles.overflowButton)}>
                <Text
                  type="label"
                  display="block"
                  maxLines={1}
                  hasTruncateTooltip={false}
                  aria-label="More breadcrumb items"
                >
                  ...
                </Text>
              </button>
            }
            popover={{
              placement: 'bottom-start',
              portal: true,
              // The breadcrumbs render in the dialog header, outside the dialog's scrolling
              // content, which is the nearest boundary element. Measured against it the button
              // always counts as hidden, and the menu would render with `display: none`.
              referenceBoundary: rootElement ?? undefined,
            }}
            menu={
              <Menu>
                {item.map((overflowItem) => (
                  <BreadcrumbMenuItem
                    key={overflowItem.path.toString()}
                    itemPath={overflowItem.path}
                    documentSchemaType={documentSchemaType}
                    documentValue={documentValue}
                    currentPath={currentPath}
                    onPathSelect={handlePathSelect}
                  />
                ))}
              </Menu>
            }
          />
          {showSeparator && <SeparatorItem>{SEPARATOR}</SeparatorItem>}
        </div>
      )
    }

    // Check if this item's path matches the current path (is selected)
    const isSelected = isEqual(item.path, currentPath)
    const isLast = index === items.length - 1

    return (
      <div
        key={key}
        {...stylex.props(styles.inline, styles.inlineShrink, isLast && styles.inlineLast)}
      >
        <BreadcrumbButton
          itemPath={item.path}
          documentSchemaType={documentSchemaType}
          documentValue={documentValue}
          currentPath={currentPath}
          isSelected={isSelected}
          onPathSelect={handlePathSelect}
        />
        {showSeparator && <SeparatorItem>{SEPARATOR}</SeparatorItem>}
      </div>
    )
  })

  return (
    <HStack ref={setRootElement} xstyle={styles.root} wrap="nowrap">
      {nodes}
    </HStack>
  )
}
