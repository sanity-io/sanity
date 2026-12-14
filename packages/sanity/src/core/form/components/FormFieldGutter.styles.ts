import * as stylex from '@stylexjs/stylex'

/** The custom property `FormFieldGutter` sets inline to the anchor name of its field's input. */
export const FORM_FIELD_ANCHOR_PATH = '--form-field-anchor-path'

/**
 * The custom property `FormFieldGutter` sets inline to the anchor name of its field's title row
 * (or of the input, when the field has no title).
 */
export const FORM_FIELD_LABEL_ANCHOR_PATH = '--form-field-label-anchor-path'

export const gutterStyles = stylex.create({
  anchor: {
    position: {
      'default': null,
      '@supports (position-anchor: --anchor)': 'absolute',
    },
    positionAnchor: {
      'default': null,
      '@supports (position-anchor: --anchor)': {
        'default': `var(${FORM_FIELD_ANCHOR_PATH})`,
        // The gutter shows only its first child (`child`), so the anchor follows that child, not a
        // prop: the base variant mark lines up with the title row while it is the one shown,
        // including while it fades out, and a divergence indicator shown in its place stays on the
        // input. A prop would move the gutter the moment the field matched its base again, and the
        // fading mark would jump from the title to the middle of the value before it disappeared.
        // `data-gutter-label-anchored` marks such a child.
        //
        // Falls back to the input's anchor when the gutter sets no label anchor (a form that
        // compares nothing, or a mark rendered without the comparison context), so the mark never
        // loses its anchor while it fades out.
        ':has(> [data-gutter-label-anchored]:first-child)': `var(${FORM_FIELD_LABEL_ANCHOR_PATH}, var(${FORM_FIELD_ANCHOR_PATH}))`,
      },
    },
    insetBlockStart: {
      'default': null,
      '@supports (position-anchor: --anchor)': 'anchor(center)',
    },
    transform: {
      'default': null,
      '@supports (position-anchor: --anchor)': 'translateY(-50%)',
    },
    lineHeight: {
      'default': null,
      '@supports (position-anchor: --anchor)': 0,
    },
  },

  /**
   * The start gutter is only capable of displaying one indicator at a time. The first element is
   * always given precedence, with all subsequent elements being hidden by this rule. Every child
   * of the gutter carries `stylex.defaultMarker()` so the ones after it can tell.
   */
  child: {
    display: {
      default: null,
      [stylex.when.siblingBefore(':is(*)')]: 'none',
    },
  },
})
