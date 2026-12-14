import {Badge} from '@astryxdesign/core/Badge'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {
  type Path,
  type SchemaType,
  isArraySchemaType,
  type DeprecatedProperty,
  type FormNodeValidation,
} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {
  type FocusEvent,
  type HTMLProps,
  type ReactNode,
  use,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
  type RefAttributes,
} from 'react'
import {BaseVariantComparisonContext} from 'sanity/_singletons'

import {TextWithTone} from '../../../components/textWithTone/TextWithTone'
import {type DocumentFieldActionNode} from '../../../config/document/fieldActions/types'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {type FormNodePresence} from '../../../presence/types'
import {useFieldActions} from '../../field/actions/useFieldActions'
import {createDescriptionId} from '../../members/common/createDescriptionId'
import {type FieldCommentsProps} from '../../types/fieldProps'
import {pathToAnchorIdent} from '../../utils/pathToAnchorIdent'
import {FormFieldGutter} from '../FormFieldGutter'
import {FormNodeDivergenceCollectionIndicator} from '../FormNodeDivergenceCollectionIndicator'
import {FormNodeDivergenceDetail} from '../FormNodeDivergenceDetail'
import {ColumnsGrid} from '../layout/ColumnsGrid'
import {FormRow} from '../layout/FormRow'
import {FormFieldBaseHeader} from './FormFieldBaseHeader'
import {FormFieldSetLegend} from './FormFieldSetLegend'
import {FormFieldValidationStatus} from './FormFieldValidationStatus'

/** @internal */
export interface FormFieldSetProps {
  /**
   *
   * @hidden
   * @beta
   */
  __unstable_headerActions?: DocumentFieldActionNode[]
  /**
   * @beta
   */
  __unstable_presence?: FormNodePresence[]
  /** @internal @deprecated DO NOT USE */
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  __internal_comments?: FieldCommentsProps
  /** @internal @deprecated ONLY USED BY AI ASSIST PLUGIN */
  __internal_slot?: ReactNode
  children: ReactNode | (() => ReactNode)
  collapsed?: boolean
  collapsible?: boolean
  columns?: number | number[]
  description?: ReactNode
  /**
   * The nesting level of the form field set
   */
  level?: number
  onCollapse?: () => void
  onExpand?: () => void
  schemaType?: SchemaType
  title?: ReactNode
  /**
   *
   * @hidden
   * @beta
   */
  validation?: FormNodeValidation[]
  inputId: string
  deprecated?: DeprecatedProperty

  path: Path
  readOnly?: boolean
  /**
   * Whether the value differs to the document's base variant.
   */
  changedFromBaseVariant?: boolean
}

function getChildren(children: ReactNode | (() => ReactNode)): ReactNode {
  return typeof children === 'function' ? children() : children
}

const FOCUS_RING = `var(--card-focus-ring-color, ${semantic['--sanity-color-focus-ring']})`

const styles = stylex.create({
  // A fieldset's min-inline-size defaults to min-content, so it wouldn't shrink with the form
  root: {
    borderWidth: 0,
    margin: 0,
    minWidth: 0,
    padding: 0,
  },
  content: {
    outline: 'none',
    transition: 'border-color 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
  },
  // The focus ring sits 2px off the content, with a gap in the card's background
  contentRing: {
    boxShadow: {
      'default': null,
      ':focus-visible': `0 0 0 2px var(--card-bg-color), 0 0 0 calc(2px + ${semantic['--sanity-focus-ring-width']}) ${FOCUS_RING}`,
    },
  },
  contentNested: {
    borderLeftWidth: 1,
    borderLeftStyle: 'solid',
    borderLeftColor: 'var(--card-border-color)',
    paddingLeft: primitives['--sanity-space-3'],
    boxShadow: {
      'default': 'inset 0 0 0 transparent',
      ':focus-visible': `0 0 0 2px var(--card-bg-color), 0 0 0 calc(2px + ${semantic['--sanity-focus-ring-width']}) ${FOCUS_RING}`,
    },
  },
  contentNestedFocused: {
    borderLeftColor: FOCUS_RING,
    boxShadow: {
      'default': `inset 1px 0 0 ${FOCUS_RING}`,
      ':focus-visible': `0 0 0 2px var(--card-bg-color), 0 0 0 calc(2px + ${semantic['--sanity-focus-ring-width']}) ${FOCUS_RING}`,
    },
  },
  // Anchors the collapsible legend's hit area (see FormFieldSetLegend) to the whole row
  headerRow: {
    alignItems: 'center',
    display: 'flex',
    position: 'relative',
  },
  // Keeps interactive header items above the legend's hit area
  headerRowItem: {
    marginLeft: primitives['--sanity-space-2'],
    position: 'relative',
  },
  headerBadge: {
    marginLeft: primitives['--sanity-space-2'],
  },
})

const EMPTY_ARRAY: never[] = []

/** @internal */
export function FormFieldSet(
  props: FormFieldSetProps &
    Omit<HTMLProps<HTMLDivElement>, 'as' | 'height' | 'ref'> &
    RefAttributes<HTMLDivElement>,
) {
  const {
    ref: forwardedRef,
    // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
    __internal_comments: comments,
    // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
    __internal_slot: slot = null,
    __unstable_headerActions: actions = EMPTY_ARRAY,
    __unstable_presence: presence = EMPTY_ARRAY,
    changedFromBaseVariant = false,
    children,
    collapsed,
    collapsible,
    columns,
    description,
    level = 0,
    onCollapse,
    onExpand,
    onFocus,
    schemaType,
    tabIndex,
    title,
    validation = EMPTY_ARRAY,
    inputId,
    path,
    deprecated,
    readOnly,
    ...restProps
  } = props
  // Only a form that compares with a base variant (Variants) needs the title row as an anchor for
  // the field mark. Everywhere else the field renders as on main.
  const comparesWithBaseVariant = use(BaseVariantComparisonContext) !== undefined

  const {focused, hovered, onMouseEnter, onMouseLeave} = useFieldActions()

  const hasValidationMarkers = validation.length > 0
  const ref = useRef<HTMLDivElement | null>(null)
  const {t} = useTranslation()

  useImperativeHandle<HTMLDivElement | null, HTMLDivElement | null>(forwardedRef, () => ref.current)

  const handleFocus = useCallback(
    (event: FocusEvent<HTMLDivElement>) => {
      const element = ref.current

      if (element === event.target) {
        if (onFocus) onFocus(event)
      }
    },
    [onFocus],
  )

  const handleToggle = useCallback(
    () => (collapsed ? onExpand?.() : onCollapse?.()),
    [collapsed, onCollapse, onExpand],
  )

  const content = useMemo(() => {
    if (collapsed) {
      return null
    }
    return (
      <ColumnsGrid columns={columns} columnGap={4} rowGap={5}>
        {getChildren(children)}
      </ColumnsGrid>
    )
  }, [children, collapsed, columns])

  return (
    <FormRow
      gutterStartCell={
        <FormFieldGutter
          path={path}
          changedFromBaseVariant={changedFromBaseVariant}
          labelAnchored={comparesWithBaseVariant ? Boolean(title) : undefined}
        />
      }
    >
      <FormNodeDivergenceDetail path={path} readOnly={readOnly}>
        <VStack
          as="fieldset"
          data-level={level}
          {...restProps}
          // `wrap` is a textarea attribute that clashes with the stack's own `wrap` prop
          wrap={undefined}
          xstyle={styles.root}
          gap={2}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
        >
          <FormFieldBaseHeader
            __internal_comments={comments}
            __internal_slot={slot}
            actions={actions}
            fieldFocused={Boolean(focused)}
            fieldHovered={hovered}
            presence={presence}
            inputId={inputId}
            content={
              <VStack gap={3}>
                <div
                  {...stylex.props(styles.headerRow)}
                  style={
                    comparesWithBaseVariant && Array.isArray(path)
                      ? {anchorName: pathToAnchorIdent('label', path)}
                      : undefined
                  }
                >
                  {title && (
                    <FormFieldSetLegend
                      collapsed={Boolean(collapsed)}
                      collapsible={collapsible}
                      onClick={collapsible ? handleToggle : undefined}
                      title={title}
                    />
                  )}
                  {deprecated && (
                    <div {...stylex.props(styles.headerBadge)}>
                      <Badge
                        data-testid={`deprecated-badge-${title}`}
                        variant="warning"
                        label={t('form.field.deprecated-label')}
                      />
                    </div>
                  )}
                  {isArraySchemaType(schemaType) && Array.isArray(path) && (
                    <div {...stylex.props(styles.headerRowItem)}>
                      <FormNodeDivergenceCollectionIndicator path={path} />
                    </div>
                  )}
                  {hasValidationMarkers && (
                    <div {...stylex.props(styles.headerRowItem)}>
                      <FormFieldValidationStatus
                        fontSize={1}
                        placement="top"
                        validation={validation}
                      />
                    </div>
                  )}
                </div>

                {deprecated && (
                  <TextWithTone data-testid={`deprecated-message-${title}`} tone="caution" size={1}>
                    {deprecated.reason}
                  </TextWithTone>
                )}

                {description && (
                  <Text
                    type="supporting"
                    id={createDescriptionId(inputId, description)}
                    display="block"
                    hasCapsize
                  >
                    {description}
                  </Text>
                )}
              </VStack>
            }
          />
          <div
            {...stylex.props(
              styles.content,
              level === 0 && styles.contentRing,
              level > 0 && styles.contentNested,
              level > 0 && Boolean(focused) && styles.contentNestedFocused,
            )}
            hidden={collapsed}
            onFocus={typeof tabIndex === 'number' && tabIndex > -1 ? handleFocus : undefined}
            ref={ref}
            tabIndex={tabIndex}
          >
            {!collapsed && content}
          </div>
        </VStack>
      </FormNodeDivergenceDetail>
    </FormRow>
  )
}
