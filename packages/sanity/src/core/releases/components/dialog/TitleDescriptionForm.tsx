import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {type EditableReleaseDocument} from '@sanity/client'
import * as stylex from '@stylexjs/stylex'
import {type ChangeEvent, useCallback, useEffect, useRef, useState} from 'react'

import {VStack} from '../../../../kit'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {getDescriptionText} from '../../../util/getDescriptionText'
import {useReleaseFormOptimisticUpdating} from '../../hooks/useReleaseFormOptimisticUpdating'

// Cap the description height and let it scroll internally past this point, so the dialog stays a
// sensible size regardless of how long the description is.
const MAX_DESCRIPTION_HEIGHT = 200

const styles = stylex.create({
  textarea: {
    'resize': 'none',
    'overflow': 'hidden',
    'appearance': 'none',
    'backgroundColor': 'transparent',
    'borderWidth': 0,
    'padding': 0,
    'borderRadius': 0,
    'outlineStyle': 'none',
    'width': '100%',
    'boxSizing': 'border-box',
    'fontFamily': primitives['--sanity-font-family-sans'],
    'margin': 0,
    'position': 'relative',
    'zIndex': 1,
    'display': 'block',
    'color': semantic['--sanity-color-input-default-enabled-fg'],
    '::placeholder': {
      color: semantic['--sanity-color-input-default-enabled-placeholder'],
    },
  },
  title: {
    'fontWeight': primitives['--sanity-font-text-weight-bold'],
    'fontSize': primitives['--sanity-font-text-4-font-size'],
    'lineHeight': primitives['--sanity-font-text-4-line-height'],
    'minHeight': primitives['--sanity-font-text-4-line-height'],
    // Disables Chrome's autofill styles
    ':-webkit-autofill': {
      WebkitTextFillColor: semantic['--sanity-color-input-default-enabled-fg'],
      transitionProperty: 'background-color',
      transitionDuration: '5000s',
      transitionDelay: '86400s',
    },
  },
  description: {
    fontWeight: primitives['--sanity-font-text-weight-regular'],
    fontSize: primitives['--sanity-font-text-2-font-size'],
    lineHeight: primitives['--sanity-font-text-2-line-height'],
    height: 'auto',
    maxWidth: 624,
  },
})

export const getIsReleaseOpen = (release: EditableReleaseDocument): boolean =>
  release.state !== 'archived' && release.state !== 'published'

function resizeTextarea(element: HTMLTextAreaElement): void {
  element.style.height = 'auto'
  element.style.height = `${element.scrollHeight}px`
}

/**
 * The editable title + description form for a release. Used inside the create/edit dialogs — the
 * release detail page itself is a read-only display surface (see ReleaseDetailsEditor), and routes
 * edits here through a dialog so editing is an explicit, intentional action.
 */
export function TitleDescriptionForm({
  release,
  onChange,
  disabled,
}: {
  release: EditableReleaseDocument
  onChange: (changedValue: EditableReleaseDocument) => void
  disabled?: boolean
}): React.JSX.Element {
  const isReleaseOpen = getIsReleaseOpen(release)
  const titleRef = useRef<HTMLTextAreaElement>(null)
  const descriptionRef = useRef<HTMLTextAreaElement>(null)
  const [scrollHeight, setScrollHeight] = useState(46)
  const {t} = useTranslation()

  const {localData, updateLocalData, createFocusHandler, handleBlur} =
    useReleaseFormOptimisticUpdating({
      externalValue: release,
      id: release._id,
      extractData: useCallback(
        ({metadata}: EditableReleaseDocument) => ({
          title: metadata.title,
          description: getDescriptionText(metadata.description),
        }),
        [],
      ),
    })

  useEffect(() => {
    if (titleRef.current) {
      resizeTextarea(titleRef.current)
    }
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- pre-existing violation, to be fixed in a follow-up
  }, [release.metadata.title])

  useEffect(() => {
    if (descriptionRef.current) {
      resizeTextarea(descriptionRef.current)
      setScrollHeight(descriptionRef.current.scrollHeight)
    }
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- pre-existing violation, to be fixed in a follow-up
  }, [release.metadata.description])

  const handleTitleChange = useCallback(
    (event: ChangeEvent<HTMLTextAreaElement>) => {
      event.preventDefault()
      const title = event.target.value
      updateLocalData({title})
      onChange({...release, metadata: {...release.metadata, title}})
      if (titleRef.current) {
        resizeTextarea(titleRef.current)
      }
    },
    [onChange, release, updateLocalData],
  )

  const handleDescriptionChange = useCallback(
    (event: ChangeEvent<HTMLTextAreaElement>) => {
      event.preventDefault()
      if (!isReleaseOpen) return

      const description = event.target.value
      updateLocalData({description})
      onChange({...release, metadata: {...release.metadata, description}})

      // Reset to 'auto' first so the textarea can shrink when text is removed
      if (descriptionRef.current) {
        resizeTextarea(descriptionRef.current)
      }

      setScrollHeight(event.currentTarget.scrollHeight)
    },
    [isReleaseOpen, onChange, release, updateLocalData],
  )

  const shouldShowDescription = isReleaseOpen || localData.description

  return (
    <VStack gap={3}>
      <textarea
        {...stylex.props(styles.textarea, styles.title)}
        ref={titleRef}
        onChange={handleTitleChange}
        onFocus={createFocusHandler('title')}
        onBlur={handleBlur}
        value={localData.title}
        placeholder={t('release.placeholder-untitled-release')}
        data-testid="release-form-title"
        readOnly={!isReleaseOpen}
        disabled={disabled}
      />
      {shouldShowDescription && (
        <textarea
          {...stylex.props(styles.textarea, styles.description)}
          ref={descriptionRef}
          autoFocus={!localData.title}
          value={localData.description}
          placeholder={t('release.form.placeholder-describe-release')}
          onChange={handleDescriptionChange}
          onFocus={createFocusHandler('description')}
          onBlur={handleBlur}
          style={{
            height: `${scrollHeight}px`,
            maxHeight: MAX_DESCRIPTION_HEIGHT,
            overflowY: scrollHeight > MAX_DESCRIPTION_HEIGHT ? 'auto' : 'hidden',
          }}
          data-testid="release-form-description"
          disabled={disabled}
          readOnly={!isReleaseOpen}
        />
      )}
    </VStack>
  )
}
