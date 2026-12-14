import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type Path, type DeprecatedProperty, type FormNodeValidation} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {type HTMLProps, memo, type ReactNode, use} from 'react'
import {BaseVariantComparisonContext} from 'sanity/_singletons'

import {type DocumentFieldActionNode} from '../../../config/document/fieldActions/types'
import {type FormNodePresence} from '../../../presence/types'
import {useFieldActions} from '../../field/actions/useFieldActions'
import {type FieldCommentsProps} from '../../types/fieldProps'
import {pathToAnchorIdent} from '../../utils/pathToAnchorIdent'
import {FormFieldGutter} from '../FormFieldGutter'
import {FormNodeDivergenceDetail} from '../FormNodeDivergenceDetail'
import {FormRow} from '../layout/FormRow'
import {mergeStyleXProps} from '../mergeStyleXProps'
import {FormFieldBaseHeader} from './FormFieldBaseHeader'
import {FormFieldHeaderText} from './FormFieldHeaderText'

const EMPTY_ARRAY: never[] = []

const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: primitives['--sanity-space-2'],
  },
  // A flex item with `min-width: auto` takes its content's minimum width, which a wide editor
  // toolbar makes wider than the field
  content: {
    minHeight: 0,
    minWidth: 0,
  },
})

/** @internal */
export interface FormFieldProps {
  /**
   * @hidden
   * @beta
   */
  __unstable_headerActions?: DocumentFieldActionNode[]
  /**
   * @hidden
   * @beta
   */
  __unstable_presence?: FormNodePresence[]
  /** @internal @deprecated DO NOT USE */
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  __internal_comments?: FieldCommentsProps
  /** @internal @deprecated ONLY USED BY AI ASSIST PLUGIN */
  __internal_slot?: ReactNode
  children: ReactNode
  description?: ReactNode
  /**
   * The unique ID used to target the actual input element
   */
  inputId?: string
  /**
   * The nesting level of the form field
   */
  level?: number
  title?: ReactNode
  /**
   * @beta
   */
  validation?: FormNodeValidation[]
  deprecated?: DeprecatedProperty
  path: Path
  /**
   * Whether the value differs to the document's base variant.
   */
  changedFromBaseVariant?: boolean
}

/**
 * @hidden
 * @beta */
export const FormField = memo(function FormField(
  props: FormFieldProps & Omit<HTMLProps<HTMLDivElement>, 'as' | 'height' | 'ref'>,
) {
  const {
    __unstable_headerActions: actions = EMPTY_ARRAY,
    __unstable_presence: presence = EMPTY_ARRAY,
    // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
    __internal_slot: slot = null,
    // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
    __internal_comments: comments,
    children,
    changedFromBaseVariant = false,
    description,
    inputId,
    level,
    path,
    readOnly,
    title,
    validation,
    deprecated,
    ...restProps
  } = props
  // Only a form that compares with a base variant (Variants) needs the title row as an anchor for
  // the field mark. Everywhere else the field renders as on main.
  const comparesWithBaseVariant = use(BaseVariantComparisonContext) !== undefined
  const {focused, hovered, onMouseEnter, onMouseLeave} = useFieldActions()

  return (
    <FormNodeDivergenceDetail path={path} readOnly={readOnly}>
      <FormRow
        gutterStartCell={
          <FormFieldGutter
            path={path}
            changedFromBaseVariant={changedFromBaseVariant}
            labelAnchored={comparesWithBaseVariant ? Boolean(title) : undefined}
          />
        }
      >
        <div
          {...restProps}
          {...mergeStyleXProps(stylex.props(styles.root), restProps)}
          data-level={level}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
        >
          {/*
        NOTE: It’s not ideal to hide validation, presence and description when there's no `title`.
        So we might want to separate the concerns of input vs formfield components later on.
      */}
          {title && (
            <FormFieldBaseHeader
              __internal_comments={comments}
              __internal_slot={slot}
              actions={actions}
              fieldFocused={Boolean(focused)}
              fieldHovered={hovered}
              presence={presence}
              inputId={inputId}
              content={
                <FormFieldHeaderText
                  labelAnchorName={
                    comparesWithBaseVariant && Array.isArray(path)
                      ? pathToAnchorIdent('label', path)
                      : undefined
                  }
                  description={description}
                  inputId={inputId}
                  title={title}
                  validation={validation}
                  deprecated={deprecated}
                />
              }
            />
          )}
          <div {...stylex.props(styles.content)}>{children}</div>
        </div>
      </FormRow>
    </FormNodeDivergenceDetail>
  )
})
