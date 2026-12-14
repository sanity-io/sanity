import {type Path} from '@sanity/types'
import {Box, Flex, type Placement, Text} from '@sanity/ui'
import * as PathUtils from '@sanity/util/paths'
import {
  type ComponentProps,
  type Ref,
  type RefObject,
  useCallback,
  useState,
  type RefAttributes,
} from 'react'

import {Autocomplete} from '../../../../ui-components/autocomplete/Autocomplete'
import {Popover} from '../../../../ui-components/popover/Popover'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Translate} from '../../../i18n/Translate'
import {useReferenceAutocompletePopoverBoundary} from '../../hooks/useReferenceAutocompletePopoverBoundary'
import {useFormBuilder} from '../../useFormBuilder'
import {autocompletePopover, noResultsText} from './ReferenceAutocomplete.css'

const FALLBACK_PLACEMENTS: Placement[] = ['top-start', 'bottom-start']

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
  const hasResults = props.options && props.options.length > 0
  const popoverBoundary = useReferenceAutocompletePopoverBoundary(referenceElement)
  const renderPopover = useCallback(
    (
      {
        content,
        hidden,
        inputElement,
        onMouseEnter,
        onMouseLeave,
      }: {
        content: React.JSX.Element | null
        hidden: boolean
        inputElement: HTMLInputElement | null
        onMouseEnter: () => void
        onMouseLeave: () => void
      },
      contentRef: Ref<HTMLDivElement>,
    ) => (
      <Popover
        className={autocompletePopover}
        data-testid="autocomplete-popover"
        placement="bottom-start"
        fallbackPlacements={FALLBACK_PLACEMENTS}
        arrow={false}
        constrainSize
        floatingBoundary={popoverBoundary}
        referenceBoundary={popoverBoundary}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        content={
          <div ref={contentRef}>
            {hasResults ? (
              content
            ) : (
              <Box padding={4}>
                <Flex alignItems="center" height="100%" justifyContent="center">
                  <Text align="center" as="div" className={noResultsText} muted trim={true}>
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
        }
        open={!loading && !hidden}
        ref={portalRef}
        portal
        referenceElement={referenceElement || inputElement}
        matchReferenceWidth
      />
    ),
    [hasResults, t, searchString, loading, portalRef, referenceElement, popoverBoundary],
  )
  return (
    <Autocomplete
      {...restProps}
      loading={loading}
      ref={ref}
      renderPopover={renderPopover}
      autoFocus={autoFocus}
    />
  )
}
