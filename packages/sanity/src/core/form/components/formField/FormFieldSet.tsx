import {components, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {
  type Path,
  type SchemaType,
  isArraySchemaType,
  type DeprecatedProperty,
  type FormNodeValidation,
} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {
  type ComponentProps,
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

import {Badge, Box, Flex, Grid, Text, VStack} from '../../../../kit'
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
import {FormRow} from '../layout/FormRow'
import {getGridTemplateColumns} from '../layout/getGridTemplateColumns'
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

const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    boxSizing: 'border-box',
    borderStyle: 'none',
    gap: components['--sanity-field-header-gap'],
  },
  columns: {
    columnGap: components['--sanity-field-columns-gap'],
  },
  content: {
    outline: 'none',
    transitionProperty: 'border-color, box-shadow',
    transitionDuration: '0.2s',
    transitionTimingFunction: 'ease-in-out',
    boxShadow: {
      'default': null,
      ':focus-visible': `0 0 0 2px ${semantic['--sanity-color-surface-default-bg']}, 0 0 0 3px var(--card-focus-ring-color)`,
    },
  },
  borderLeft: {
    borderLeftWidth: 1,
    borderLeftStyle: 'solid',
    borderLeftColor: 'var(--card-border-color)',
    boxShadow: {
      'default': 'inset 0 0 0 transparent',
      ':focus-visible': `0 0 0 2px ${semantic['--sanity-color-surface-default-bg']}, 0 0 0 3px var(--card-focus-ring-color)`,
    },
  },
  borderLeftFocused: {
    borderLeftColor: 'var(--card-focus-ring-color)',
    boxShadow: {
      'default': 'inset 1px 0 0 var(--card-focus-ring-color)',
      ':focus-visible': `0 0 0 2px ${semantic['--sanity-color-surface-default-bg']}, 0 0 0 3px var(--card-focus-ring-color)`,
    },
  },
  // Anchors the collapsible legend's hit area (see FormFieldSetLegend) to the whole row
  headerRow: {
    position: 'relative',
  },
  // Keeps interactive header items above the legend's hit area
  headerRowItem: {
    position: 'relative',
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
    className,
    collapsed,
    collapsible,
    columns,
    description,
    level = 0,
    onCollapse,
    onExpand,
    onFocus,
    schemaType,
    style,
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
      <Grid
        alignItems="flex-start"
        gridTemplateColumns={columns ? getGridTemplateColumns(columns) : undefined}
        rowGap={5}
        xstyle={styles.columns}
      >
        {getChildren(children)}
      </Grid>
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
          {...(restProps as ComponentProps<'fieldset'>)}
          className={className}
          style={style}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
          xstyle={styles.root}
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
                <Flex
                  alignItems="center"
                  xstyle={styles.headerRow}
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
                    <Box marginLeft={2}>
                      <Badge data-testid={`deprecated-badge-${title}`} tone="caution">
                        {t('form.field.deprecated-label')}
                      </Badge>
                    </Box>
                  )}
                  {isArraySchemaType(schemaType) && Array.isArray(path) && (
                    <Box marginLeft={2} xstyle={styles.headerRowItem}>
                      <FormNodeDivergenceCollectionIndicator path={path} />
                    </Box>
                  )}
                  {hasValidationMarkers && (
                    <Box marginLeft={2} xstyle={styles.headerRowItem}>
                      <FormFieldValidationStatus
                        fontSize={1}
                        placement="top"
                        validation={validation}
                      />
                    </Box>
                  )}
                </Flex>

                {deprecated && (
                  <TextWithTone data-testid={`deprecated-message-${title}`} tone="caution" size={1}>
                    {deprecated.reason}
                  </TextWithTone>
                )}

                {description && (
                  <Text
                    muted
                    size={1}
                    id={createDescriptionId(inputId, description)}
                    as="div"
                    trim={true}
                  >
                    {description}
                  </Text>
                )}
              </VStack>
            }
          />
          <Box
            xstyle={[
              styles.content,
              level > 0 && styles.borderLeft,
              level > 0 && focused && styles.borderLeftFocused,
            ]}
            hidden={collapsed}
            paddingLeft={level === 0 ? 0 : 3}
            onFocus={typeof tabIndex === 'number' && tabIndex > -1 ? handleFocus : undefined}
            ref={ref}
            tabIndex={tabIndex}
          >
            {!collapsed && content}
          </Box>
        </VStack>
      </FormNodeDivergenceDetail>
    </FormRow>
  )
}
