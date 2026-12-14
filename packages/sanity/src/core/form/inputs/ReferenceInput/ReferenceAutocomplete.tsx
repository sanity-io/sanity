import {type Path} from '@sanity/types'
import * as PathUtils from '@sanity/util/paths'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps, type RefObject, useCallback, useState, type RefAttributes} from 'react'

import {Autocomplete, type AutocompletePopupProps, Box, Flex, Text} from '../../../../kit'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Translate} from '../../../i18n/Translate'
import {useReferenceAutocompletePopoverBoundary} from '../../hooks/useReferenceAutocompletePopoverBoundary'
import {useFormBuilder} from '../../useFormBuilder'

const styles = stylex.create({
  noResultsText: {
    wordBreak: 'break-word',
  },
})

/**
 * @internal
 */
export function ReferenceAutocomplete(
  props: ComponentProps<typeof Autocomplete> & {
    path: Path
    referenceElement: HTMLDivElement | null
    searchString?: string
    portalRef?: RefObject<HTMLDivElement | null>
  } & RefAttributes<HTMLInputElement>,
) {
  const {focusPath} = useFormBuilder()
  const {ref, searchString, loading, portalRef, referenceElement, path, ...restProps} = props

  /**
   * Path here is the path of the reference input, not including the _ref segment, that is why we use the
   * startsWith function to validate the autoFocus condition.
   *
   * If the focusPath is either `[field]` or `[field, _ref]` we want to autoFocus the input.
   */
  const [autoFocus] = useState(() => (PathUtils.startsWith(path, focusPath) ? true : false))

  const {t} = useTranslation()
  const popoverBoundary = useReferenceAutocompletePopoverBoundary(referenceElement)
  const renderPopup = useCallback(
    ({hasOptions, list, loading: isLoading}: AutocompletePopupProps) => {
      if (isLoading) return null
      return (
        <div data-testid="autocomplete-popover">
          {hasOptions ? (
            list
          ) : (
            <Box padding={4}>
              <Flex alignItems="center" height="100%" justifyContent="center">
                <Text align="center" muted as="div" trim={true} xstyle={styles.noResultsText}>
                  <Translate
                    t={t}
                    i18nKey="inputs.reference.no-results-for-query"
                    values={{searchTerm: searchString || ''}}
                  />
                </Text>
              </Flex>
            </Box>
          )}
        </div>
      )
    },
    [t, searchString],
  )
  return (
    <Autocomplete
      {...restProps}
      clearButton
      clearValueWhenEmpty={false}
      loading={loading}
      ref={ref}
      renderPopup={renderPopup}
      popupAnchor={referenceElement}
      matchReferenceWidth
      popupBoundary={popoverBoundary}
      popupRef={portalRef}
      autoFocus={autoFocus}
    />
  )
}
