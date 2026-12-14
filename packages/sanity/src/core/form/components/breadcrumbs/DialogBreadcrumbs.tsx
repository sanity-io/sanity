import {useTelemetry} from '@sanity/telemetry/react'
import {isKeySegment, type Path, type SchemaType} from '@sanity/types'
import {Badge, Text, Box, Flex, PressArea} from '@sanity/ui'
import {isEqual} from '@sanity/util/paths'
import {
  type PropsWithChildren,
  useCallback,
  use,
  useMemo,
  useState,
  type RefAttributes,
} from 'react'
import {EnhancedObjectDialogScrollContext} from 'sanity/_singletons'

import {Button} from '../../../../ui-components/button/Button'
import {useElementSize} from '../../../../ui-components/hooks/useElementSize'
import {Menu} from '../../../../ui-components/menu/Menu'
import {MenuButton} from '../../../../ui-components/menuButton/MenuButton'
import {MenuItem} from '../../../../ui-components/menuItem/MenuItem'
import {useFormValue} from '../../contexts/FormValue'
import {useBreadcrumbPreview} from '../../hooks/useBreadcrumbPreview'
import {useBreadcrumbSiblingInfo} from '../../hooks/useBreadcrumbSiblingInfo'
import {useFormCallbacks} from '../../studio/contexts/FormCallbacks'
import {NestedObjectOpened} from '../../studio/tree-editing/__telemetry__/nestedObjects.telemetry'
import {shouldBeInBreadcrumb} from '../../studio/tree-editing/utils/build-tree-editing-state/utils'
import {useFormBuilder} from '../../useFormBuilder'
import {breadcrumbItem, breadcrumbSurface} from './DialogBreadcrumbs.css'

const MAX_LENGTH = 5
const SEPARATOR = '/'

const overflowButtonStyle: React.CSSProperties = {
  maxHeight: '1rem',
  overflow: 'hidden',
  minWidth: '2ch',
}

const overflowTextStyle: React.CSSProperties = {
  overflow: 'hidden',
  padding: '8px 0',
}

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
    <Box ref={ref}>
      <Text size={1} muted as="div" trim={true}>
        {children}
      </Text>
    </Box>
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
    <Box className={breadcrumbSurface} padding={1} radius={2}>
      <Flex alignItems="center" style={{minWidth: 0}}>
        {index !== undefined && (
          <Box flexBasis="auto" flexGrow={0} flexShrink={0}>
            <Badge text={`#${index}`} />
          </Box>
        )}
        <Box
          padding={1}
          style={{
            minWidth: 0,
            overflow: 'hidden',
          }}
        >
          <Text
            muted={!isSelected}
            size={1}
            weight={isSelected ? 'bold' : 'medium'}
            truncate={1}
            style={{whiteSpace: 'nowrap', textTransform: capitalize ? 'capitalize' : undefined}}
            as="div"
            trim={true}
          >
            {title}
          </Text>
        </Box>
      </Flex>
    </Box>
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
    <Box className={breadcrumbItem} width="fit-content" minWidth="0">
      <PressArea
        type="button"
        onClick={handleClick}
        title={title}
        aria-label={title}
        aria-current={isSelected ? 'location' : false}
        data-testid={`breadcrumb-item-${title?.toLowerCase().replace(/ /g, '-')}`}
      >
        <BreadcrumbItemContent title={title} isSelected={isSelected} index={siblingInfo?.index} />
      </PressArea>
    </Box>
  )
}

/**
 * Menu item version of breadcrumb for overflow dropdown.
 * Uses the studio MenuItem for proper keyboard navigation within Menu.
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
        <Flex alignItems="center" style={{minWidth: 0, maxWidth: '250px'}}>
          {siblingInfo && <Badge text={`#${siblingInfo.index}`} />}
          <Box
            paddingLeft={siblingInfo?.index ? 1 : 0}
            paddingY={1}
            style={{
              minWidth: 0,
              overflow: 'hidden',
            }}
          >
            <Text
              size={1}
              truncate={1}
              style={{whiteSpace: 'nowrap', textTransform: 'capitalize'}}
              title={title}
              as="div"
              trim={true}
            >
              {title}
            </Text>
          </Box>
        </Flex>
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
  const [rootElement, setRootElement] = useState<HTMLDivElement | null>(null)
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
        <Flex key={key} alignItems="center">
          <MenuButton
            id="breadcrumb-overflow-menu-button"
            button={
              <Button mode="bleed" paddingLeft={1} paddingY={1} style={overflowButtonStyle} text="">
                <Flex overflow="hidden">
                  <Text
                    size={1}
                    weight="medium"
                    truncate={1}
                    style={overflowTextStyle}
                    aria-label="More breadcrumb items"
                    as="div"
                    trim={true}
                  >
                    ...
                  </Text>
                </Flex>
              </Button>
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
        </Flex>
      )
    }

    // Check if this item's path matches the current path (is selected)
    const isSelected = isEqual(item.path, currentPath)
    const isLast = index === items.length - 1

    return (
      <Flex
        key={key}
        alignItems="center"
        flexBasis={isLast ? '0%' : undefined}
        flexGrow={isLast ? 1 : undefined}
        flexShrink={isLast ? 1 : undefined}
        minWidth="0"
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
      </Flex>
    )
  })

  return (
    <Flex
      alignItems="center"
      flexWrap="nowrap"
      minWidth="0"
      overflow="hidden"
      ref={setRootElement}
      width="100%"
    >
      {nodes}
    </Flex>
  )
}
