import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {type ObjectSchemaType} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {type MouseEvent} from 'react'
import {useTranslation} from 'sanity/i18n'

import {Inline, Heading, Text, Box, PressArea, VStack} from '../../../../../kit'
import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'
import {structureLocaleNamespace} from '../../../../i18n'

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
const preventDefault = (event: MouseEvent<HTMLElement>) => event.preventDefault()

const styles = stylex.create({
  // Container queries pick the heading size from the width of the title container, not the viewport.
  titleContainer: {
    containerType: 'inline-size',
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
    <VStack marginBottom={6} gap={4} xstyle={styles.titleContainer}>
      {!isSingleton && (
        <Inline gap={1}>
          <Text muted size={1} as="div" trim={true}>
            {schemaType.title ?? schemaType.name}
          </Text>
          {description && (
            <Tooltip content={description} placement="right">
              <InfoOutlineIcon data-testid="schema-description-icon" />
            </Tooltip>
          )}
        </Inline>
      )}
      <Heading
        as="h2"
        data-heading
        muted={!title}
        xstyle={styles.heading}
        data-testid="document-panel-document-title"
        trim
      >
        {onTitleClick ? (
          // The heading wraps the button rather than sitting inside it: a button's children are
          // presentational, so a heading inside one loses its role. The text keeps the heading's
          // container-query sizes, which a v5 Text would override.
          <Box as="span" width="fit-content">
            <PressArea
              data-testid="document-panel-document-title-field"
              onClick={onTitleClick}
              onMouseDown={preventDefault}
              type="button"
            >
              {titleText}
            </PressArea>
          </Box>
        ) : (
          titleText
        )}
      </Heading>
    </VStack>
  )
}
