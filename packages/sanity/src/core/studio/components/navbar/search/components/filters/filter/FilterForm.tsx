import {TrashIcon} from '@sanity/icons/Trash'
import {Text, Box, Flex, VStack} from '@sanity/ui'
import {type ErrorInfo, Suspense, useCallback, useState} from 'react'
import FocusLock, {MoveFocusInside} from 'react-focus-lock'

import {Button} from '../../../../../../../../ui-components/button/Button'
import {ErrorBoundary} from '../../../../../../../../ui-components/errorBoundary/ErrorBoundary'
import {toneProps} from '../../../../../../../../ui-components/tones/tones'
import {LoadingBlock} from '../../../../../../../components/loadingBlock/LoadingBlock'
import {supportsTouch} from '../../../../../../../util/supportsTouch'
import {useSearchState} from '../../../contexts/search/useSearchState'
import {getFilterDefinition} from '../../../definitions/filters'
import {getOperatorDefinition} from '../../../definitions/operators'
import {type SearchFilter} from '../../../types'
import {getFieldFromFilter, getFilterKey} from '../../../utils/filterUtils'
import {FilterDetails} from '../common/FilterDetails'
import {FilterError} from './FilterError'
import {OperatorsMenuButton} from './OperatorsMenuButton'

interface FilterFormProps {
  filter: SearchFilter
}

interface ErrorParams {
  error: Error
  info: ErrorInfo
}

export function FilterForm({filter}: FilterFormProps) {
  const [errorParams, setErrorParams] = useState<ErrorParams | null>(null)
  const {
    dispatch,
    state: {definitions, fullscreen},
  } = useSearchState()

  const filterDefinition = getFilterDefinition(definitions.filters, filter.filterName)
  const operator = getOperatorDefinition(definitions.operators, filter.operatorType)
  const fieldDefinition = getFieldFromFilter(definitions.fields, filter)
  const filterKey = getFilterKey(filter)

  const handleClose = useCallback(() => {
    dispatch({
      filterKey: getFilterKey(filter),
      type: 'TERMS_FILTERS_REMOVE',
    })
  }, [dispatch, filter])

  const handleValueChange = useCallback(
    (value: any) => {
      dispatch({
        filterKey: filterKey,
        type: 'TERMS_FILTERS_SET_VALUE',
        value,
      })
    },
    [dispatch, filterKey],
  )

  const handleCatchError = useCallback((params: ErrorParams) => {
    setErrorParams(params)
  }, [])

  // The operator menu and the remove button are interactive while the input's chunk is still
  // loading. Once the user has used one of them, moving focus into the input when it arrives
  // would take focus off what they are doing (and close an open operator menu), so the move is
  // only made when the form has not been touched yet.
  const [formTouched, setFormTouched] = useState(false)
  const handleFormInteraction = useCallback(() => {
    setFormTouched(true)
  }, [])

  const Component = operator?.inputComponent

  if (errorParams) {
    return <FilterError padding={4} />
  }

  // Flex order is reversed to ensure form inputs are focusable first
  return (
    <ErrorBoundary onCatch={handleCatchError}>
      <FocusLock autoFocus={!supportsTouch} returnFocus>
        <Flex
          flexDirection="column-reverse"
          onKeyDownCapture={handleFormInteraction}
          onPointerDownCapture={handleFormInteraction}
        >
          {/* Value */}
          {Component && (
            <Box borderTop padding={3}>
              {/* Operator input components are code-split (see definitions/operators/lazyInputComponents).
                  FocusLock autofocuses when it mounts, before the input has loaded, so once the input
                  is in the DOM focus is moved into it; the wrapper sits outside the operator-keyed input
                  and therefore only does this once, not on every operator change. */}
              <Suspense fallback={<LoadingBlock />}>
                <MoveFocusInside disabled={supportsTouch || formTouched}>
                  <Component
                    // re-render on new operators
                    key={filter.operatorType}
                    fieldDefinition={fieldDefinition}
                    onChange={handleValueChange}
                    value={filter.value}
                  />
                </MoveFocusInside>
              </Suspense>
            </Box>
          )}

          {/* Title, description and operator */}
          <Box padding={3}>
            <VStack gap={3}>
              <Flex alignItems="flex-start" gap={3} justifyContent="space-between">
                <Box paddingLeft={1} paddingRight={2} paddingY={1}>
                  <FilterDetails filter={filter} />
                </Box>

                {fullscreen && (
                  <Button
                    icon={TrashIcon}
                    mode="bleed"
                    onClick={handleClose}
                    tone="critical"
                    tooltipProps={{content: 'Remove filter'}}
                  />
                )}
              </Flex>
              {filterDefinition?.description && (
                <Box {...toneProps('transparent')} border padding={3} radius={2}>
                  <Text muted size={1} as="div" trim={true}>
                    {filterDefinition.description}
                  </Text>
                </Box>
              )}
              <OperatorsMenuButton filter={filter} operator={operator} />
            </VStack>
          </Box>
        </Flex>
      </FocusLock>
    </ErrorBoundary>
  )
}
