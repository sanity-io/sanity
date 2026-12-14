import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type Path} from '@sanity/types'
import * as PathUtils from '@sanity/util/paths'
import * as stylex from '@stylexjs/stylex'
import {type Ref, type RefObject, useCallback, useMemo, useState} from 'react'

import {Popover, type PopoverProps} from '../../../../ui-components/popover/Popover'
import {useElementSize} from '../../../astryx'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Translate} from '../../../i18n/Translate'
import {useReferenceAutocompletePopoverBoundary} from '../../hooks/useReferenceAutocompletePopoverBoundary'
import {useFormBuilder} from '../../useFormBuilder'
import {mutedStyles} from '../arrays/common/typography'
import {
  ReferenceCombobox,
  type ReferenceComboboxOption,
  type ReferenceComboboxPopoverProps,
  type ReferenceComboboxProps,
} from './ReferenceCombobox'

const styles = stylex.create({
  noResults: {
    padding: primitives['--sanity-space-4'],
  },
  fill: {
    height: '100%',
  },
})

const FALLBACK_PLACEMENTS: PopoverProps['fallbackPlacements'] = ['top-start', 'bottom-start']

/**
 * @internal
 */
export function ReferenceAutocomplete(
  props: Omit<ReferenceComboboxProps<ReferenceComboboxOption>, 'renderPopover'> & {
    path: Path
    referenceElement: HTMLDivElement | null
    searchString?: string
    portalRef?: RefObject<HTMLDivElement | null>
  },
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
  // The popover is as wide as the field it belongs to, not only no wider than it
  const referenceWidth = useElementSize(referenceElement)?.border.width
  const popoverStyle = useMemo(
    () => (referenceWidth === undefined ? undefined : {width: referenceWidth}),
    [referenceWidth],
  )
  const renderPopover = useCallback(
    (
      {content, hidden, inputElement, onMouseEnter, onMouseLeave}: ReferenceComboboxPopoverProps,
      contentRef: Ref<HTMLDivElement>,
    ) => (
      <Popover
        data-testid="autocomplete-popover"
        placement="bottom-start"
        fallbackPlacements={FALLBACK_PLACEMENTS}
        arrow={false}
        constrainSize
        floatingBoundary={popoverBoundary}
        referenceBoundary={popoverBoundary}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        overflow="auto"
        content={
          <div ref={contentRef}>
            {hasResults ? (
              content
            ) : (
              <div {...stylex.props(styles.noResults)}>
                <HStack align="center" justify="center" xstyle={styles.fill}>
                  <Text
                    display="block"
                    justify="center"
                    wordBreak="break-word"
                    hasCapsize
                    xstyle={mutedStyles.text}
                  >
                    <Translate
                      t={t}
                      i18nKey="inputs.reference.no-results-for-query"
                      values={{searchTerm: searchString || ''}}
                    />
                  </Text>
                </HStack>
              </div>
            )}
          </div>
        }
        open={!loading && !hidden}
        ref={portalRef}
        portal
        referenceElement={referenceElement || inputElement}
        matchReferenceWidth
        style={popoverStyle}
      />
    ),
    [
      hasResults,
      t,
      searchString,
      loading,
      portalRef,
      referenceElement,
      popoverBoundary,
      popoverStyle,
    ],
  )
  return (
    <ReferenceCombobox
      {...restProps}
      loading={loading}
      ref={ref}
      renderPopover={renderPopover}
      autoFocus={autoFocus}
    />
  )
}
