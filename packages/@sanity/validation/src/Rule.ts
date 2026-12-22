/* oxlint-disable typescript/no-deprecated -- this is the concrete implementation of the legacy Rule internals */
import {Rule as BaseRule} from '@sanity/schema'
import {isInternalValidator} from '@sanity/schema/_internal'
import {
  type CustomValidator,
  type Rule as IRule,
  type RuleClass,
  type RuleSpec,
  type SchemaType,
  type ValidationMarker,
  type Validator,
} from '@sanity/types'
import get from 'lodash-es/get.js'

import {ClientUnavailableError, CurrentUserUnavailableError} from './clientUnavailable'
import {validationMarkerCodes} from './codes'
import {type InternalValidationContext} from './types'
import {convertToValidationMarker} from './util/convertToValidationMarker'
import {isLocalizedMessages, localizeMessage} from './util/localizeMessage'
import {pathToString} from './util/pathToString'
import {arrayValidators} from './validators/arrayValidator'
import {booleanValidators} from './validators/booleanValidator'
import {dateValidators} from './validators/dateValidator'
import {genericValidators} from './validators/genericValidator'
import {numberValidators} from './validators/numberValidator'
import {objectValidators} from './validators/objectValidator'
import {hasCustomSlugUniqueness, slugUniquenessValidator} from './validators/slugValidator'
import {stringValidators} from './validators/stringValidator'

const typeValidators = {
  Boolean: booleanValidators,
  Number: numberValidators,
  String: stringValidators,
  Array: arrayValidators,
  Object: objectValidators,
  Date: dateValidators,
}

const isFieldRef = (constraint: unknown): constraint is {type: symbol; path: string | string[]} => {
  if (typeof constraint !== 'object' || !constraint) return false
  return (constraint as Record<string, unknown>).type === Rule.FIELD_REF
}

const EMPTY_ARRAY: unknown[] = []

/** For the rules in a composite one: only the composite is a check, but they fail like one. */
const ignoreCheck = () => () => {}

/**
 * Whether the schema's author wrote the check, as opposed to the declared rules and the validators
 * that Sanity adds. Slug rules can be inherited from a compiled base type, so the callback is
 * classified using the options of the field that is validated.
 */
function isAuthoredCheck(spec: RuleSpec, type: SchemaType | undefined): boolean {
  switch (spec.flag) {
    case 'custom':
    case 'media':
      return (
        !isInternalValidator(spec.constraint) ||
        (spec.constraint === slugUniquenessValidator && hasCustomSlugUniqueness(type?.options))
      )
    case 'all':
    case 'either':
      return spec.constraint.some((rule) =>
        rule._rules.some((child) => isAuthoredCheck(child, type)),
      )
    default:
      return false
  }
}

const fallbackCodeForRule = (flag: string) => {
  if (flag === 'custom') return validationMarkerCodes.custom
  if (flag === 'media') return validationMarkerCodes.mediaCustom
  if (flag === 'all') return validationMarkerCodes.ruleAllFailed
  if (flag === 'either') return validationMarkerCodes.ruleEitherFailed
  return validationMarkerCodes.validationFailed
}

/**
 * Concrete Rule implementation with validation logic.
 * This extends the base Rule class from `@sanity/schema` and adds the validate method.
 *
 * Note: `RuleClass` and `Rule` are split to fit the current `@sanity/types`
 * setup. Classes are a bit weird in the `@sanity/types` package because classes
 * create an actual javascript class while simultaneously creating a type
 * definition.
 *
 * This implicitly creates two types:
 * 1. the instance type — `Rule` and
 * 2. the static/class type - `RuleClass`
 *
 * The `RuleClass` type contains the static methods and the `Rule` instance
 * contains the instance methods.
 *
 * This package exports the RuleClass as a value without implicitly exporting
 * an instance definition. This should help reminder downstream users to import
 * from the `@sanity/types` package.
 *
 * @internal
 */
// export class Rule extends BaseRule implements IRule {
export const Rule: RuleClass = class Rule extends BaseRule implements IRule {
  static array = (def?: SchemaType): IRule => new Rule(def).type('Array')
  static object = (def?: SchemaType): IRule => new Rule(def).type('Object')
  static string = (def?: SchemaType): IRule => new Rule(def).type('String')
  static number = (def?: SchemaType): IRule => new Rule(def).type('Number')
  static boolean = (def?: SchemaType): IRule => new Rule(def).type('Boolean')
  static dateTime = (def?: SchemaType): IRule => new Rule(def).type('Date')

  clone(): Rule {
    const rule = new Rule()
    rule._type = this._type
    rule._message = this._message
    rule._required = this._required
    rule._rules = [...this._rules]
    rule._level = this._level
    rule._fieldRules = this._fieldRules
    rule._typeDef = this._typeDef
    return rule
  }

  async validate(
    value: unknown,
    options: Parameters<IRule['validate']>[1],
  ): Promise<ValidationMarker[]> {
    const {__internal = {}, ...context} = options as InternalValidationContext
    const {
      customValidation = true,
      customValidationConcurrencyLimiter,
      markIncomplete,
      onCustomCheck,
    } = __internal

    const valueIsEmpty = value === null || value === undefined

    // Short-circuit on optional, empty fields
    if (valueIsEmpty && this._required === 'optional') {
      return EMPTY_ARRAY as ValidationMarker[]
    }

    const rules =
      // Run only the _custom_ functions if the rule is not set to required or optional
      this._required === undefined && valueIsEmpty
        ? this._rules.filter((curr) => curr.flag === 'custom')
        : this._rules

    const validators = (this._type && typeValidators[this._type]) || genericValidators

    const results = await Promise.all(
      rules.map(async (curr) => {
        if (curr.flag === undefined) {
          throw new Error('Invalid rule, did not contain "flag"-property')
        }

        const validator: Validator | undefined = validators[curr.flag]
        if (!validator) {
          const forType = this._type ? `type "${this._type}"` : 'rule without declared type'
          throw new Error(`Validator for flag "${curr.flag}" not found for ${forType}`)
        }

        let specConstraint = 'constraint' in curr ? curr.constraint : null
        if (isFieldRef(specConstraint)) {
          specConstraint = get(context.parent, specConstraint.path)
        }

        const isComposite = curr.flag === 'all' || curr.flag === 'either'
        let finishCustomCheck: ReturnType<NonNullable<typeof onCustomCheck>> | undefined
        if (isAuthoredCheck(curr, context.type)) {
          const finish = onCustomCheck?.(context.path ?? [])
          if (customValidation) {
            finishCustomCheck = finish
          } else if (!isComposite) {
            markIncomplete?.()
            return []
          }
        }

        if (
          curr.flag === 'custom' &&
          customValidationConcurrencyLimiter &&
          !(specConstraint as CustomValidator)?.bypassConcurrencyLimit
        ) {
          const customValidator = specConstraint as CustomValidator
          specConstraint = (...args: Parameters<CustomValidator>) =>
            customValidationConcurrencyLimiter.run(() => customValidator(...args), context.signal)
        }

        const message = isLocalizedMessages(this._message)
          ? localizeMessage(this._message, context.i18n)
          : this._message

        try {
          // Built-in reference and composite rules need run state. Custom
          // callbacks still receive only the public validation context.
          const validatorContext = isComposite
            ? // What a composite rule reports depends on all of its children, so they are one check
              {...context, __internal: {...__internal, onCustomCheck: onCustomCheck && ignoreCheck}}
            : curr.flag === 'reference'
              ? {...context, __internal}
              : context
          const result = await validator(specConstraint, value, message, validatorContext)
          const markers = convertToValidationMarker(result, this._level, context, {
            code: fallbackCodeForRule(curr.flag),
          })
          finishCustomCheck?.(markers)
          return markers
        } catch (err) {
          context.signal?.throwIfAborted()
          markIncomplete?.()
          if (err instanceof ClientUnavailableError) {
            __internal.onSkippedCheck?.({path: context.path ?? [], reason: 'client-unavailable'})
            return []
          }
          if (err instanceof CurrentUserUnavailableError) {
            if (finishCustomCheck) {
              const markers = convertToValidationMarker(
                {
                  code: validationMarkerCodes.validationException,
                  message: 'This check reads the current user, who is not known here',
                },
                'error',
                context,
              )
              finishCustomCheck(markers)
              return markers
            }
            __internal.onSkippedCheck?.({
              path: context.path ?? [],
              reason: 'current-user-unavailable',
            })
            return []
          }

          const errorMessage = `${pathToString(
            context.path,
          )}: Exception occurred while validating value: ${err.message}`

          const markers = convertToValidationMarker(
            {code: validationMarkerCodes.validationException, message: errorMessage},
            'error',
            context,
          )
          finishCustomCheck?.(markers)
          return markers
        }
      }),
    )

    return results.flat()
  }
}
