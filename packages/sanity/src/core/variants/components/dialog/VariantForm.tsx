import {isPortableTextBlock, toPlainText} from '@portabletext/toolkit'
import {AddIcon} from '@sanity/icons/Add'
import {TrashIcon} from '@sanity/icons/Trash'
import {type Path} from '@sanity/mutate'
import {useTelemetry} from '@sanity/telemetry/react'
import {type PortableTextBlock} from '@sanity/types'
import {Card, TextArea, TextInput} from '@sanity/ui'
import {randomKey} from '@sanity/util/content'
import {
  type ChangeEvent,
  Fragment,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useState,
} from 'react'
import {IntentLink} from 'sanity/router'
import {Text, Flex, Box, VStack} from 'ui5'

import {Button} from '../../../../ui-components/button/Button'
import {TextWithTone} from '../../../components/textWithTone/TextWithTone'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Translate} from '../../../i18n/Translate'
import {VariantDetailLinkClicked} from '../../__telemetry__/variants.telemetry'
import {
  type ResolvedVariantType,
  useVariantConditions,
  useVariantTypes,
} from '../../hooks/useVariantConditions'
import {type VariantsLocaleResourceKeys, variantsLocaleNamespace} from '../../i18n'
import {VARIANTS_INTENT} from '../../plugin'
import {useAllVariants} from '../../store/useAllVariants'
import {getVariantId, getVariantTitle} from '../../tool/util'
import {type EditableSystemVariant, type SystemVariant} from '../../types'
import {
  getConditionKeyValidationError,
  getConditionValueValidationError,
} from '../../util/conditionValidation'
import {getVariantTitleValue} from '../../util/getIsVariantInvalid'
import {type NormalizedVariantConditionMap} from '../../util/normalizeVariantConditions'
import {getPriorityInputValidationError} from '../../util/priorityValidation'
import {createPortableTextDescription} from '../../util/variantDefaults'
import {getVariantType} from '../../util/variantType'
import {ConditionAutocompleteInput} from './ConditionAutocompleteInput'
import {ConditionMappedRow} from './ConditionMappedRow'
import {ConditionMenuButton} from './ConditionMenuButton'
import {
  buildConditionSuggestionIndex,
  getConditionKeyOptions,
  getConditionValueOptions,
} from './conditionSuggestions'

interface ConditionRow {
  id: string
  key: string
  value: string
}

type ConditionMismatchKey = 'conditions.mismatch.unknown-key' | 'conditions.mismatch.unknown-value'

type ConditionValidationKey = VariantsLocaleResourceKeys | ConditionMismatchKey

interface ConditionRowValidation {
  key: ConditionValidationKey | null
  value: ConditionValidationKey | null
}

const EMPTY_DEFINITIONS: readonly NormalizedVariantConditionMap[] = []
const NO_RESOLVED_TYPES: ResolvedVariantType[] = []

function getConditionRows(conditions: EditableSystemVariant['conditions']): ConditionRow[] {
  const rows = Object.entries(conditions).map(([key, value]) => ({
    id: randomKey(12),
    key,
    value,
  }))

  return rows.length ? rows : [{id: randomKey(12), key: '', value: ''}]
}

function getConditionsFromRows(rows: ConditionRow[]): EditableSystemVariant['conditions'] {
  return rows.reduce<EditableSystemVariant['conditions']>((conditions, row) => {
    const key = row.key.trim()
    const value = row.value.trim()

    if (key && value) {
      conditions[key] = value
    }

    return conditions
  }, {})
}

function isConditionRowEmpty(row: ConditionRow): boolean {
  return !row.key.trim() && !row.value.trim()
}

function isConditionMismatchKey(key: ConditionValidationKey): key is ConditionMismatchKey {
  return key === 'conditions.mismatch.unknown-key' || key === 'conditions.mismatch.unknown-value'
}

function getEmptyConditionRowValidation(): ConditionRowValidation {
  return {key: null, value: null}
}

function getConditionRowsValidation(
  rows: ConditionRow[],
  definitions?: readonly NormalizedVariantConditionMap[],
): Map<number, ConditionRowValidation> {
  const conditionRowsValidation = new Map<number, ConditionRowValidation>()
  const seenKeys = new Set<string>()

  rows.forEach((row, index) => {
    const validation: ConditionRowValidation = {key: null, value: null}
    const key = row.key.trim()
    const value = row.value.trim()

    if (key) {
      if (seenKeys.has(key)) {
        validation.key = 'dialog.create.condition-key.duplicate'
      } else {
        seenKeys.add(key)
      }

      const keyError = getConditionKeyValidationError(row.key)

      if (!validation.key && keyError === 'reserved') {
        validation.key = 'dialog.create.condition-key.reserved'
      } else if (!validation.key && keyError === 'invalid') {
        validation.key = 'dialog.create.condition-key.invalid'
      }
    } else if (value) {
      validation.key = 'dialog.create.condition-key.required'
    }

    const valueError = getConditionValueValidationError(row.value)

    if ((key || isConditionRowEmpty(row)) && valueError === 'empty') {
      validation.value = 'dialog.create.condition-value.required'
    } else if (valueError === 'invalid') {
      validation.value = 'dialog.create.condition-value.invalid'
    }

    // Compare the stored strings as persisted. Trimming here would treat `" loyal "` as
    // configured while the picker and the overview still flag it, and save would keep it.
    if (definitions && row.key && !validation.key) {
      const definition = definitions.find((item) => item.name === row.key)

      if (!definition) {
        validation.key = 'conditions.mismatch.unknown-key'
      } else if (
        row.value &&
        !validation.value &&
        !definition.values.some((item) => item.value === row.value)
      ) {
        validation.value = 'conditions.mismatch.unknown-value'
      }
    }

    conditionRowsValidation.set(index, validation)
  })

  return conditionRowsValidation
}

function hasConditionRowsValidationErrors(
  validation: Map<number, ConditionRowValidation>,
): boolean {
  return Array.from(validation.values()).some(({key, value}) => key || value)
}

function getPortableTextDescriptionValue(description?: PortableTextBlock[]): string {
  if (!Array.isArray(description) || !description.every(isPortableTextBlock)) {
    return ''
  }

  return toPlainText(description)
}

function DuplicateVariantLink(props: {children?: ReactNode; variantId?: string}) {
  const telemetry = useTelemetry()

  return (
    <IntentLink
      intent={VARIANTS_INTENT}
      params={{id: props.variantId}}
      onClick={() => telemetry.log(VariantDetailLinkClicked, {location: 'variant_dialog'})}
    >
      {props.children}
    </IntentLink>
  )
}

const DUPLICATE_MESSAGE_COMPONENTS = {VariantLink: DuplicateVariantLink}

/**
 * The duplicate messages embed a `<VariantLink>` tag for the rich inline error; the native
 * `customValidity` message must be plain text, so the tags are stripped there.
 */
function stripVariantLinkTags(message: string): string {
  return message.replace(/<\/?VariantLink>/g, '')
}

export type VariantFormChangeHandler = (path: Path, value: unknown) => void

export function VariantForm(props: {
  duplicateConditionsOf?: SystemVariant
  duplicateTitleOf?: SystemVariant
  /** Edit dialogs lock the type. Create shows a picker only when more than one type is resolved. */
  lockType?: boolean
  onChange: VariantFormChangeHandler
  onConditionValidityChange: (invalid: boolean) => void
  onPriorityValidityChange: (invalid: boolean) => void
  showValidation?: boolean
  value: EditableSystemVariant
}) {
  const {
    duplicateConditionsOf,
    duplicateTitleOf,
    lockType = false,
    onChange,
    onConditionValidityChange,
    onPriorityValidityChange,
    showValidation = false,
    value,
  } = props
  const {t} = useTranslation(variantsLocaleNamespace)
  const {t: tStudio} = useTranslation()
  const translateConditionValidation = (key: ConditionValidationKey, row: ConditionRow) =>
    isConditionMismatchKey(key)
      ? tStudio(key, {key: row.key, value: row.value})
      : t(key, {key: row.key, value: row.value})
  const {data: variants} = useAllVariants()
  const variantTypes = useVariantTypes()
  const typeKey = getVariantType(value)
  const conditionsConfig = useVariantConditions(typeKey)
  const resolvedTypes = variantTypes.status === 'ready' ? variantTypes.types : NO_RESOLVED_TYPES
  const showTypePicker = resolvedTypes.length > 1
  const typeOptions = resolvedTypes.map((type) => ({
    value: type.key,
    title: type.label,
    description: type.description,
  }))
  const selectedTypeOption = typeOptions.find((option) => option.value === typeKey)
  const suggestionIndex = useMemo(
    () =>
      buildConditionSuggestionIndex(
        variants.filter((variant) => getVariantType(variant) === typeKey),
      ),
    [typeKey, variants],
  )
  const mappedDefinitions =
    conditionsConfig.mode === 'mapped' && conditionsConfig.status === 'ready'
      ? conditionsConfig.definitions
      : undefined
  const mappedLoading = conditionsConfig.mode === 'mapped' && conditionsConfig.status === 'loading'
  // PROTOTYPE (2 Dec): with configured conditions, the targeting is edited the way the detail page
  // reads it: one Targeting block, each condition a sentence ("Audience is members") joined by
  // "and", and the priority as the block's last line.
  const sentenceLayout = conditionsConfig.mode === 'mapped'
  const titleId = useId()
  const titleErrorId = useId()
  const descriptionId = useId()
  const priorityId = useId()
  const priorityDescriptionId = useId()
  const priorityErrorId = useId()
  const conditionErrorIdPrefix = useId()
  // `conditions` is stored as an object, but object keys are awkward to edit live:
  // duplicates collapse and partial key edits like "far" -> "favorite" can lose data.
  // Keep rows locally while editing, then commit back once they serialize cleanly.
  const [conditionRows, setConditionRows] = useState(() => getConditionRows(value.conditions))
  const [priorityInput, setPriorityInput] = useState(() => String(value.priority))
  const mappedNotReady = conditionsConfig.mode === 'mapped' && conditionsConfig.status !== 'ready'
  const conditionsValidation = useMemo(
    () => getConditionRowsValidation(conditionRows, mappedDefinitions),
    [conditionRows, mappedDefinitions],
  )
  const usedConditionKeys = useMemo(
    () => new Set(conditionRows.map((row) => row.key).filter(Boolean)),
    [conditionRows],
  )
  const hasUnusedMappedKeys = Boolean(
    mappedDefinitions?.some((item) => !usedConditionKeys.has(item.name)),
  )

  const hasTitle = Boolean(getVariantTitleValue(value))
  const showTitleRequiredError = showValidation && !hasTitle
  const duplicateTitleVariant = showValidation && hasTitle ? duplicateTitleOf : undefined
  const showTitleError = showTitleRequiredError || Boolean(duplicateTitleVariant)
  const titleCustomValidity = showTitleRequiredError
    ? t('dialog.create.variant-title.required')
    : duplicateTitleVariant
      ? stripVariantLinkTags(
          t('dialog.create.variant-title.duplicate', {
            title: getVariantTitle(duplicateTitleVariant),
          }),
        )
      : undefined
  const duplicateConditionsVariant = showValidation ? duplicateConditionsOf : undefined
  const priorityValidationError = getPriorityInputValidationError(priorityInput)
  const showPriorityError = showValidation && priorityValidationError

  const lastConditionRow = conditionRows[conditionRows.length - 1]
  const lastConditionComplete = Boolean(
    lastConditionRow && !hasConditionRowsValidationErrors(conditionsValidation),
  )
  const conditionsInvalid = mappedNotReady || hasConditionRowsValidationErrors(conditionsValidation)
  const canAddCondition =
    lastConditionComplete &&
    !mappedNotReady &&
    (conditionsConfig.mode === 'freeform' || hasUnusedMappedKeys)
  const addConditionDisabledHint =
    lastConditionComplete && conditionsConfig.mode === 'mapped' && !hasUnusedMappedKeys
      ? t('dialog.create.action.add-condition.none-remaining')
      : t('dialog.create.action.add-condition.disabled-hint')

  const updateConditionRows = useCallback(
    (nextRows: ConditionRow[]) => {
      const rows = nextRows.length ? nextRows : getConditionRows({})

      setConditionRows(rows)

      const nextRowsValidation = getConditionRowsValidation(rows, mappedDefinitions)
      const nextRowsInvalid = mappedNotReady || hasConditionRowsValidationErrors(nextRowsValidation)

      if (nextRows.length === 0 || !nextRowsInvalid) {
        onChange(['conditions'], getConditionsFromRows(nextRows))
      }
    },
    [mappedDefinitions, mappedNotReady, onChange],
  )

  useEffect(() => {
    onConditionValidityChange(conditionsInvalid)
  }, [conditionsInvalid, onConditionValidityChange])

  const handleTitleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      onChange(['metadata', 'title'], event.currentTarget.value)
    },
    [onChange],
  )

  const handleDescriptionChange = useCallback(
    (event: ChangeEvent<HTMLTextAreaElement>) => {
      onChange(
        ['metadata', 'description'],
        createPortableTextDescription(event.currentTarget.value),
      )
    },
    [onChange],
  )

  const handleTypeChange = useCallback(
    (nextType: string) => {
      if (lockType || nextType === typeKey) {
        return
      }

      onChange(['metadata', 'type'], nextType)
      setConditionRows(getConditionRows({}))
      onChange(['conditions'], {})
    },
    [lockType, onChange, typeKey],
  )

  const handlePriorityChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const rawValue = event.currentTarget.value
      const nextValue = event.currentTarget.valueAsNumber

      setPriorityInput(rawValue)
      const priorityValidationError = getPriorityInputValidationError(rawValue)
      onPriorityValidityChange(Boolean(priorityValidationError))

      if (Number.isFinite(nextValue)) {
        onChange(['priority'], nextValue)
      }
    },
    [onChange, onPriorityValidityChange],
  )

  const handleConditionChange = useCallback(
    (index: number, field: 'key' | 'value', nextValue: string) => {
      const nextRows = conditionRows.map((row, rowIndex) =>
        rowIndex === index ? {...row, [field]: nextValue} : row,
      )

      updateConditionRows(nextRows)
    },
    [conditionRows, updateConditionRows],
  )

  const handleMappedKeyChange = useCallback(
    (index: number, nextKey: string) => {
      // A value only makes sense for the key it was picked under, so switching keys resets it.
      const nextRows = conditionRows.map((row, rowIndex) =>
        rowIndex === index && row.key !== nextKey ? {...row, key: nextKey, value: ''} : row,
      )

      updateConditionRows(nextRows)
    },
    [conditionRows, updateConditionRows],
  )

  const handleAddCondition = useCallback(() => {
    if (!canAddCondition) {
      return
    }

    updateConditionRows([...conditionRows, {id: randomKey(12), key: '', value: ''}])
  }, [canAddCondition, conditionRows, updateConditionRows])

  const handleRemoveCondition = useCallback(
    (index: number) => {
      const nextRows = conditionRows.filter((_, rowIndex) => rowIndex !== index)

      updateConditionRows(nextRows)
    },
    [conditionRows, updateConditionRows],
  )

  const priorityField = (
    <TextInput
      aria-describedby={
        showPriorityError ? `${priorityDescriptionId} ${priorityErrorId}` : priorityDescriptionId
      }
      aria-invalid={showPriorityError ? 'true' : undefined}
      customValidity={
        showPriorityError && priorityValidationError
          ? t(`dialog.create.priority.${priorityValidationError}`)
          : undefined
      }
      data-testid="variant-form-priority"
      fontSize={2}
      id={priorityId}
      inputMode="decimal"
      onChange={handlePriorityChange}
      type="number"
      value={priorityInput}
    />
  )

  return (
    <VStack gap={5}>
      <VStack gap={3}>
        <Text as="label" htmlFor={titleId} size={1} weight="medium" trim={true}>
          {t('dialog.create.variant-title.label')}
        </Text>
        <TextInput
          autoFocus
          aria-describedby={showTitleError ? titleErrorId : undefined}
          aria-invalid={showTitleError ? 'true' : undefined}
          aria-required="true"
          customValidity={titleCustomValidity}
          data-testid="variant-form-title"
          fontSize={2}
          id={titleId}
          onChange={handleTitleChange}
          placeholder={t('dialog.create.variant-title.placeholder')}
          value={typeof value.metadata?.title === 'string' ? value.metadata.title : ''}
        />
        {showTitleError && (
          <TextWithTone
            data-testid="variant-form-title-error"
            id={titleErrorId}
            size={1}
            tone="critical"
          >
            {duplicateTitleVariant ? (
              <Translate
                t={t}
                i18nKey="dialog.create.variant-title.duplicate"
                components={DUPLICATE_MESSAGE_COMPONENTS}
                componentProps={{variantId: getVariantId(duplicateTitleVariant._id)}}
                values={{title: getVariantTitle(duplicateTitleVariant)}}
              />
            ) : (
              t('dialog.create.variant-title.required')
            )}
          </TextWithTone>
        )}
      </VStack>

      <VStack gap={3}>
        <Text as="label" htmlFor={descriptionId} size={1} weight="medium" trim={true}>
          {t('dialog.create.description.label')}
        </Text>
        <TextArea
          data-testid="variant-form-description"
          fontSize={1}
          id={descriptionId}
          onChange={handleDescriptionChange}
          placeholder={t('dialog.create.description.placeholder')}
          rows={3}
          value={getPortableTextDescriptionValue(value.metadata?.description)}
        />
      </VStack>

      {!sentenceLayout && (
        <VStack gap={3}>
          <Text as="label" htmlFor={priorityId} size={1} weight="medium" trim={true}>
            {t('dialog.create.priority.label')}
          </Text>
          <Text
            data-testid="variant-form-priority-description"
            id={priorityDescriptionId}
            muted
            size={1}
            trim={true}
          >
            {t('dialog.create.priority.tooltip')}
          </Text>
          {priorityField}
          {showPriorityError && priorityValidationError && (
            <TextWithTone
              data-testid="variant-form-priority-error"
              id={priorityErrorId}
              size={1}
              tone="critical"
            >
              {t(`dialog.create.priority.${priorityValidationError}`)}
            </TextWithTone>
          )}
        </VStack>
      )}

      {showTypePicker ? (
        <VStack gap={3}>
          <Text size={1} weight="medium" as="div" trim={true}>
            {t('dialog.create.type.label')}
          </Text>
          <ConditionMenuButton
            disabled={lockType}
            label={t('dialog.create.type.label')}
            onSelect={handleTypeChange}
            options={typeOptions}
            placeholder={t('dialog.create.type.placeholder')}
            selected={selectedTypeOption}
            testId="variant-form-type"
          />
        </VStack>
      ) : null}

      <TargetingFrame sentence={sentenceLayout}>
        <Text
          size={1}
          weight={sentenceLayout ? 'semibold' : 'medium'}
          as={sentenceLayout ? 'h2' : 'div'}
          trim={true}
        >
          {sentenceLayout ? t('detail.targeting.title') : t('dialog.create.conditions.title')}
        </Text>

        {conditionsConfig.mode === 'mapped' && conditionsConfig.status === 'error' ? (
          <VStack data-testid="variant-form-conditions-error" gap={3}>
            <TextWithTone size={1} tone="critical">
              {t(
                conditionsConfig.retry
                  ? 'dialog.create.conditions.error'
                  : 'dialog.create.conditions.invalid',
              )}
            </TextWithTone>
            {conditionsConfig.retry ? (
              <Flex>
                <Button
                  mode="ghost"
                  onClick={conditionsConfig.retry}
                  text={t('dialog.create.conditions.retry')}
                  type="button"
                />
              </Flex>
            ) : null}
          </VStack>
        ) : null}

        {mappedDefinitions || mappedLoading ? (
          // While the list loads, the rows already render (disabled) so the form does not jump
          // once the definitions arrive.
          <VStack
            data-testid={mappedLoading ? 'variant-form-conditions-loading' : undefined}
            gap={3}
          >
            {conditionRows.map((row, index) => {
              const validation = conditionsValidation.get(index) ?? getEmptyConditionRowValidation()
              const showKeyError =
                validation.key === 'conditions.mismatch.unknown-key' ||
                (showValidation && validation.key)
              const showValueError =
                validation.value === 'conditions.mismatch.unknown-value' ||
                (showValidation && validation.value)

              return (
                <Fragment key={row.id}>
                  {index > 0 && (
                    // Indented past the icon in the key dropdown, like the detail page's "and"
                    <Box paddingLeft={4}>
                      <Text muted size={1} weight="medium" as="div" trim={true}>
                        {t('detail.targeting.and')}
                      </Text>
                    </Box>
                  )}
                  <ConditionMappedRow
                    sentence
                    definitions={mappedDefinitions ?? EMPTY_DEFINITIONS}
                    disableRemove={isConditionRowEmpty(row) && conditionRows.length === 1}
                    keyError={
                      showKeyError && validation.key
                        ? translateConditionValidation(validation.key, row)
                        : null
                    }
                    loading={mappedLoading}
                    onRemove={() => handleRemoveCondition(index)}
                    onSelectKey={(nextKey) => handleMappedKeyChange(index, nextKey)}
                    onSelectValue={(nextValue) => handleConditionChange(index, 'value', nextValue)}
                    position={index + 1}
                    selectedKey={row.key}
                    selectedValue={row.value}
                    usedKeys={usedConditionKeys}
                    valueError={
                      showValueError && validation.value
                        ? translateConditionValidation(validation.value, row)
                        : null
                    }
                  />
                </Fragment>
              )
            })}
          </VStack>
        ) : null}

        {conditionsConfig.mode === 'freeform' ? (
          <VStack gap={2}>
            {conditionRows.map((row, index) => {
              const validation = conditionsValidation.get(index) ?? getEmptyConditionRowValidation()
              const valueValidation = showValidation ? validation.value : null
              const conditionValidationError = validation.key || valueValidation
              const errorId = `${conditionErrorIdPrefix}-${row.id}`

              return (
                <VStack key={row.id} gap={2}>
                  <Flex alignItems="center" gap={2}>
                    <Box flexBasis="0%" flexGrow={1}>
                      <ConditionAutocompleteInput
                        autoFocus={index > 0}
                        ariaLabel={t('dialog.create.condition-key.label')}
                        customValidity={
                          validation.key
                            ? translateConditionValidation(validation.key, row)
                            : undefined
                        }
                        describedBy={validation.key ? errorId : undefined}
                        invalid={Boolean(validation.key)}
                        onChange={(nextValue) => handleConditionChange(index, 'key', nextValue)}
                        options={getConditionKeyOptions(suggestionIndex, conditionRows, index)}
                        placeholder={t('dialog.create.condition-key.placeholder')}
                        testId="variant-form-condition-key"
                        value={row.key}
                      />
                    </Box>
                    <Box flexBasis="0%" flexGrow={1}>
                      <ConditionAutocompleteInput
                        ariaLabel={t('dialog.create.condition-value.label')}
                        customValidity={
                          valueValidation
                            ? translateConditionValidation(valueValidation, row)
                            : undefined
                        }
                        describedBy={!validation.key && valueValidation ? errorId : undefined}
                        invalid={Boolean(valueValidation)}
                        onChange={(nextValue) => handleConditionChange(index, 'value', nextValue)}
                        options={getConditionValueOptions(suggestionIndex, row.key)}
                        placeholder={t('dialog.create.condition-value.placeholder')}
                        testId="variant-form-condition-value"
                        value={row.value}
                      />
                    </Box>
                    <Button
                      aria-label={t('dialog.create.remove-condition.aria-label', {
                        position: index + 1,
                      })}
                      data-testid="variant-form-remove-condition"
                      disabled={isConditionRowEmpty(row) && conditionRows.length === 1}
                      icon={TrashIcon}
                      mode="bleed"
                      onClick={() => handleRemoveCondition(index)}
                      tone="critical"
                      tooltipProps={{content: t('dialog.create.remove-condition')}}
                      type="button"
                    />
                  </Flex>
                  {conditionValidationError ? (
                    <TextWithTone
                      data-testid={
                        validation.key
                          ? 'variant-form-condition-key-error'
                          : 'variant-form-condition-value-error'
                      }
                      id={errorId}
                      size={1}
                      tone="critical"
                    >
                      {translateConditionValidation(conditionValidationError, row)}
                    </TextWithTone>
                  ) : null}
                </VStack>
              )
            })}
          </VStack>
        ) : null}

        {duplicateConditionsVariant && (
          <TextWithTone
            data-testid="variant-form-conditions-duplicate-error"
            size={1}
            tone="critical"
          >
            <Translate
              t={t}
              i18nKey="dialog.create.conditions.duplicate"
              components={DUPLICATE_MESSAGE_COMPONENTS}
              componentProps={{variantId: getVariantId(duplicateConditionsVariant._id)}}
              values={{title: getVariantTitle(duplicateConditionsVariant)}}
            />
          </TextWithTone>
        )}

        <Flex>
          <Button
            disabled={!canAddCondition}
            icon={AddIcon}
            mode="ghost"
            onClick={handleAddCondition}
            text={t('dialog.create.action.add-condition')}
            tooltipProps={canAddCondition ? null : {content: addConditionDisabledHint}}
            type="button"
          />
        </Flex>

        {sentenceLayout && (
          <VStack data-testid="variant-form-priority-sentence" gap={2}>
            <Flex alignItems="center" flexWrap="wrap" gap={2}>
              <Text as="label" htmlFor={priorityId} muted size={1} trim={true}>
                {t('dialog.create.priority.label')}
              </Text>
              <Box style={{width: 72}}>{priorityField}</Box>
              <Text id={priorityDescriptionId} muted size={1} as="div">
                {t('dialog.create.priority.sentence')}
              </Text>
            </Flex>
            {showPriorityError && priorityValidationError && (
              <TextWithTone
                data-testid="variant-form-priority-error"
                id={priorityErrorId}
                size={1}
                tone="critical"
              >
                {t(`dialog.create.priority.${priorityValidationError}`)}
              </TextWithTone>
            )}
          </VStack>
        )}
      </TargetingFrame>
    </VStack>
  )
}

/**
 * PROTOTYPE: the targeting section's frame. With configured conditions it is the bordered block the
 * detail page shows; otherwise the plain stack the form has always used.
 */
function TargetingFrame({sentence, children}: {sentence: boolean; children: ReactNode}) {
  if (!sentence) return <VStack gap={3}>{children}</VStack>
  return (
    <Card border data-testid="variant-form-targeting" padding={4} radius={3}>
      <VStack gap={4}>{children}</VStack>
    </Card>
  )
}
