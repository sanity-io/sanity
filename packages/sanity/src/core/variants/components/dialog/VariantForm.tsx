import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {isPortableTextBlock, toPlainText} from '@portabletext/toolkit'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {AddIcon} from '@sanity/icons/Add'
import {TrashIcon} from '@sanity/icons/Trash'
import {type Path} from '@sanity/mutate'
import {useTelemetry} from '@sanity/telemetry/react'
import {type PortableTextBlock} from '@sanity/types'
import {randomKey} from '@sanity/util/content'
import * as stylex from '@stylexjs/stylex'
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

import {Button} from '../../../../ui-components/button/Button'
import {StudioCard} from '../../../astryx'
import {TextWithTone} from '../../../components/textWithTone/TextWithTone'
import {NativeTextArea, NativeTextField} from '../../../form/inputs/common/nativeControls'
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
import {VARIANT_CONDITION_TYPE} from '../../store/constants'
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

const styles = stylex.create({
  priorityInput: {
    flexShrink: 0,
    // Wide enough for a negative decimal such as -1000.5 beside the browser's spin buttons
    width: 120,
  },
  join: {
    paddingInlineStart: primitives['--sanity-space-3'],
  },
  grow: {
    flexBasis: '0%',
    flexGrow: 1,
  },
})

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
  const rows = conditions.map(({_key, name, value}) => ({
    id: _key,
    key: name,
    value,
  }))

  return rows.length ? rows : [{id: randomKey(12), key: '', value: ''}]
}

function getConditionsFromRows(rows: ConditionRow[]): EditableSystemVariant['conditions'] {
  return rows.flatMap((row) => {
    const name = row.key.trim()
    const value = row.value.trim()

    return name && value ? [{_key: row.id, _type: VARIANT_CONDITION_TYPE, name, value}] : []
  })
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
  const titleId = useId()
  const titleErrorId = useId()
  const descriptionId = useId()
  const priorityId = useId()
  const priorityDescriptionId = useId()
  const priorityErrorId = useId()
  const conditionErrorIdPrefix = useId()
  // Rows can hold incomplete or duplicate conditions while they are edited, which the stored
  // `conditions` must never contain. Keep rows locally while editing, then commit back once they
  // serialize cleanly.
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
      const rows = nextRows.length ? nextRows : getConditionRows([])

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
      setConditionRows(getConditionRows([]))
      onChange(['conditions'], [])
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
    <NativeTextField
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
      id={priorityId}
      inputMode="decimal"
      onChange={handlePriorityChange}
      type="number"
      value={priorityInput}
    />
  )

  return (
    <VStack gap={8}>
      <VStack gap={3}>
        <label htmlFor={titleId}>
          <Text hasCapsize type="label">
            {t('dialog.create.variant-title.label')}
          </Text>
        </label>
        <NativeTextField
          autoFocus
          aria-describedby={showTitleError ? titleErrorId : undefined}
          aria-invalid={showTitleError ? 'true' : undefined}
          aria-required="true"
          customValidity={titleCustomValidity}
          data-testid="variant-form-title"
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
        <label htmlFor={descriptionId}>
          <Text hasCapsize type="label">
            {t('dialog.create.description.label')}
          </Text>
        </label>
        <NativeTextArea
          data-testid="variant-form-description"
          id={descriptionId}
          onChange={handleDescriptionChange}
          placeholder={t('dialog.create.description.placeholder')}
          rows={3}
          value={getPortableTextDescriptionValue(value.metadata?.description)}
        />
      </VStack>

      {showTypePicker ? (
        <VStack gap={3}>
          <Text as="div" hasCapsize type="label">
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

      {/* The targeting reads the way the detail page shows it: one Targeting block, each condition
          a sentence ("Audience is members") joined by "and", and the priority as its last line. */}
      <StudioCard border data-testid="variant-form-targeting" padding={4} radius={3}>
        <VStack gap={5}>
          <Text as="h2" hasCapsize type="label" weight="semibold">
            {t('detail.targeting.title')}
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
                <HStack>
                  <Button
                    mode="ghost"
                    onClick={conditionsConfig.retry}
                    text={t('dialog.create.conditions.retry')}
                    type="button"
                  />
                </HStack>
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
                const validation =
                  conditionsValidation.get(index) ?? getEmptyConditionRowValidation()
                const showKeyError =
                  validation.key === 'conditions.mismatch.unknown-key' ||
                  (showValidation && validation.key)
                const showValueError =
                  validation.value === 'conditions.mismatch.unknown-value' ||
                  (showValidation && validation.value)

                return (
                  <Fragment key={row.id}>
                    {index > 0 && <ConditionJoin />}
                    <ConditionMappedRow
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
                      onSelectValue={(nextValue) =>
                        handleConditionChange(index, 'value', nextValue)
                      }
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
            <VStack gap={3}>
              {conditionRows.map((row, index) => {
                const validation =
                  conditionsValidation.get(index) ?? getEmptyConditionRowValidation()
                const valueValidation = showValidation ? validation.value : null
                const conditionValidationError = validation.key || valueValidation
                const errorId = `${conditionErrorIdPrefix}-${row.id}`

                return (
                  <Fragment key={row.id}>
                    {index > 0 && <ConditionJoin />}
                    <VStack gap={2}>
                      <HStack align="center" gap={2}>
                        <div {...stylex.props(styles.grow)}>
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
                        </div>
                        <Text as="div" color="secondary" hasCapsize type="supporting">
                          {t('dialog.create.conditions.is')}
                        </Text>
                        <div {...stylex.props(styles.grow)}>
                          <ConditionAutocompleteInput
                            ariaLabel={t('dialog.create.condition-value.label')}
                            customValidity={
                              valueValidation
                                ? translateConditionValidation(valueValidation, row)
                                : undefined
                            }
                            describedBy={!validation.key && valueValidation ? errorId : undefined}
                            invalid={Boolean(valueValidation)}
                            onChange={(nextValue) =>
                              handleConditionChange(index, 'value', nextValue)
                            }
                            options={getConditionValueOptions(suggestionIndex, row.key)}
                            placeholder={t('dialog.create.condition-value.placeholder')}
                            testId="variant-form-condition-value"
                            value={row.value}
                          />
                        </div>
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
                      </HStack>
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
                  </Fragment>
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

          <HStack>
            <Button
              disabled={!canAddCondition}
              icon={AddIcon}
              mode="ghost"
              onClick={handleAddCondition}
              text={t('dialog.create.action.add-condition')}
              tooltipProps={canAddCondition ? null : {content: addConditionDisabledHint}}
              type="button"
            />
          </HStack>

          <VStack data-testid="variant-form-priority-sentence" gap={2}>
            <HStack align="center" gap={2} wrap="wrap">
              <label htmlFor={priorityId}>
                <Text color="secondary" hasCapsize type="supporting">
                  {t('dialog.create.priority.label')}
                </Text>
              </label>
              <div {...stylex.props(styles.priorityInput)}>{priorityField}</div>
              <Text
                as="div"
                color="secondary"
                data-testid="variant-form-priority-description"
                hasCapsize
                id={priorityDescriptionId}
                type="supporting"
              >
                {t('dialog.create.priority.sentence')}
              </Text>
            </HStack>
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
        </VStack>
      </StudioCard>
    </VStack>
  )
}

/**
 * The "and" between two conditions: a document must match every condition. Indented by the
 * fields' own padding, so it lines up with where their content starts: an input's text, or a
 * dropdown's icon.
 */
function ConditionJoin() {
  const {t} = useTranslation(variantsLocaleNamespace)
  return (
    <div {...stylex.props(styles.join)}>
      <Text as="div" color="secondary" hasCapsize type="label">
        {t('detail.targeting.and')}
      </Text>
    </div>
  )
}
