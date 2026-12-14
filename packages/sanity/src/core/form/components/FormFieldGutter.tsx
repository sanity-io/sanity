import * as stylex from '@stylexjs/stylex'
import {type ComponentType, type CSSProperties} from 'react'

import {type BaseFieldProps} from '../types/fieldProps'
import {pathToAnchorIdent} from '../utils/pathToAnchorIdent'
import {FormBaseVariantDiffIndicator} from './FormBaseVariantDiffIndicator'
import {FormDivergenceIndicator} from './FormDivergenceIndicator'

/** The custom property `FormFieldGutter` sets inline to the anchor name of its field's input. */
const formFieldAnchorPath = '--form-field-anchor-path'

/**
 * The custom property `FormFieldGutter` sets inline to the anchor name of its field's title row
 * (or of the input, when the field has no title).
 */
const formFieldLabelAnchorPath = '--form-field-label-anchor-path'

const styles = stylex.create({
  anchor: {
    insetBlockStart: {'default': null, '@supports (position-anchor: --anchor)': 'anchor(center)'},
    lineHeight: {'default': null, '@supports (position-anchor: --anchor)': 0},
    position: {'default': null, '@supports (position-anchor: --anchor)': 'absolute'},
    // The gutter shows only its first child (see `FormBaseVariantDiffIndicator`), so the anchor
    // follows that child, not a prop: the base variant mark lines up with the title row while it is
    // the one shown, including while it fades out, and a divergence indicator shown in its place
    // stays on the input. A prop would move the gutter the moment the field matched its base again,
    // and the fading mark would jump from the title to the middle of the value before it
    // disappeared. `data-gutter-label-anchored` marks such a child. It falls back to the input's
    // anchor when the gutter sets no label anchor (a form that compares nothing, or a mark rendered
    // without the comparison context), so the mark never loses its anchor while it fades out.
    positionAnchor: {
      'default': null,
      '@supports (position-anchor: --anchor)': {
        'default': `var(${formFieldAnchorPath})`,
        ':has(> [data-gutter-label-anchored]:first-child)': `var(${formFieldLabelAnchorPath}, var(${formFieldAnchorPath}))`,
      },
    },
    transform: {'default': null, '@supports (position-anchor: --anchor)': 'translateY(-50%)'},
  },
})

/**
 * @internal
 */
export type FormFieldGutterProps = Pick<BaseFieldProps, 'path' | 'changedFromBaseVariant'> & {
  /**
   * Whether the field has a title row to line a base variant mark up with. Without one the mark
   * keeps following the input. Left undefined when the form compares nothing with a base variant
   * (every document outside Variants), so the gutter adds nothing for the mark.
   */
  labelAnchored?: boolean
}

/**
 * The contents of the form field start gutter.
 *
 * @internal
 */
export const FormFieldGutter: ComponentType<FormFieldGutterProps> = ({
  path,
  changedFromBaseVariant,
  labelAnchored,
}) => {
  // `FormField` and `FormFieldSet` are exported from `sanity`, and `path` only became a required
  // prop in v5.17. Custom inputs written before that still render them without one, so the gutter
  // must tolerate a missing path instead of letting `pathToAnchorIdent` throw and take down the
  // whole form. Without a path there is nothing to anchor to and no divergence to look up.
  const hasPath = Array.isArray(path)

  return (
    <div
      data-testid="form-field-gutter"
      {...(hasPath ? stylex.props(styles.anchor) : {})}
      style={
        hasPath
          ? ({
              [formFieldAnchorPath]: pathToAnchorIdent('input', path),
              // A base variant mark lines up with the field's title row whatever the kind of field
              // (the input of a Portable Text field or an object has no single place to follow).
              // Which of the two the gutter follows is decided in CSS by the child it shows
              // (`styles.anchor`), never by `changedFromBaseVariant`: the mark keeps its place
              // while it fades out, and a divergence indicator shown first stays on the input.
              ...(labelAnchored === undefined
                ? {}
                : {
                    [formFieldLabelAnchorPath]: pathToAnchorIdent(
                      labelAnchored ? 'label' : 'input',
                      path,
                    ),
                  }),
            } as CSSProperties)
          : undefined
      }
    >
      {hasPath && <FormDivergenceIndicator path={path} />}
      <FormBaseVariantDiffIndicator changedFromBaseVariant={changedFromBaseVariant} />
    </div>
  )
}
