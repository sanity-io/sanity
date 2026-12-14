import {Heading} from '@astryxdesign/core/Heading'
import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {type ObjectSchemaType} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {type MouseEvent} from 'react'
import {useTranslation} from 'sanity/i18n'

import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'
import {structureLocaleNamespace} from '../../../../i18n'
import {textStyles} from '../../textStyles'

interface DocumentHeaderProps {
  documentId: string
  schemaType: ObjectSchemaType
  title?: string
  /**
   * When given, the title is a button that calls this. Left out when no
   * single field sets the title or the form is read-only.
   */
  onTitleClick?: () => void
}

// Leave focus where it is until the title field mounts and takes it.
const preventDefault = (event: MouseEvent<HTMLButtonElement>) => event.preventDefault()

/**
 * Container queries pick the heading size from the width of the title container, so the title
 * shrinks with the pane rather than with the window.
 */
const styles = stylex.create({
  titleContainer: {
    containerType: 'inline-size',
    marginBottom: primitives['--sanity-space-6'],
  },
  heading: {
    fontSize: {
      'default': primitives['--sanity-font-heading-4-font-size'],
      '@container (max-width: 560px)': primitives['--sanity-font-heading-3-font-size'],
      '@container (max-width: 420px)': primitives['--sanity-font-heading-2-font-size'],
    },
    lineHeight: {
      'default': primitives['--sanity-font-heading-4-line-height'],
      '@container (max-width: 560px)': primitives['--sanity-font-heading-3-line-height'],
      '@container (max-width: 420px)': primitives['--sanity-font-heading-2-line-height'],
    },
    overflowWrap: 'break-word',
    textWrap: 'pretty',
  },
  titleButtonBox: {
    display: 'block',
    width: 'fit-content',
  },
  pressArea: {
    appearance: 'none',
    backgroundColor: 'transparent',
    backgroundImage: 'none',
    borderWidth: 0,
    borderRadius: primitives['--sanity-radius-2'],
    color: 'inherit',
    cursor: 'pointer',
    font: 'inherit',
    margin: 0,
    outline: 'none',
    padding: 0,
    textAlign: 'start',
    boxShadow: {
      'default': null,
      ':focus-visible': `0 0 0 ${semantic['--sanity-focus-ring-width']} ${semantic['--sanity-color-focus-ring']}`,
    },
  },
})

/**
 * Header containing current document title and type.
 * Document type is hidden if the document `_id` matches the current document `_type`.
 * The entire header is hidden if container queries are not supported.
 */
export const FormHeader = ({documentId, schemaType, title, onTitleClick}: DocumentHeaderProps) => {
  const isSingleton = documentId === schemaType.name
  const description = schemaType.description
  const {t} = useTranslation(structureLocaleNamespace)

  if (schemaType.__experimental_formPreviewTitle === false) {
    return null
  }

  const titleText = title ?? t('document-view.form-view.form-title-fallback')

  return (
    <VStack gap={5} xstyle={styles.titleContainer}>
      {!isSingleton && (
        <HStack align="center" gap={1} wrap="wrap">
          <Text type="supporting" color="inherit" as="div" hasCapsize xstyle={textStyles.muted}>
            {schemaType.title ?? schemaType.name}
          </Text>
          {description && (
            <Tooltip content={description} placement="right">
              <InfoOutlineIcon data-testid="schema-description-icon" />
            </Tooltip>
          )}
        </HStack>
      )}
      <Heading
        level={2}
        color="inherit"
        data-heading
        xstyle={[styles.heading, !title && textStyles.muted]}
        data-testid="document-panel-document-title"
        hasCapsize
      >
        {onTitleClick ? (
          // The heading wraps the button rather than sitting inside it: a button's children are
          // presentational, so a heading inside one loses its role. The text keeps the heading's
          // container-query sizes.
          <span {...stylex.props(styles.titleButtonBox)}>
            <button
              {...stylex.props(styles.pressArea)}
              data-testid="document-panel-document-title-field"
              onClick={onTitleClick}
              onMouseDown={preventDefault}
              type="button"
            >
              {titleText}
            </button>
          </span>
        ) : (
          titleText
        )}
      </Heading>
    </VStack>
  )
}
