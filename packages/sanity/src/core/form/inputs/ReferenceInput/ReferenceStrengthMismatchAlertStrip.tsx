import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'

import {Button} from '../../../../ui-components/button/Button'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Translate} from '../../../i18n/Translate'
import {AlertStrip} from '../../components/AlertStrip'
import {mutedStyles} from '../arrays/common/typography'

/**
 * Alert strip that shows an explanation and action prompting the user to fix a mismatch in
 * reference strength, eg when the schema declares it should be weak, but the reference is actually
 * strong, or wise versa.
 *
 * @internal
 */
export function ReferenceStrengthMismatchAlertStrip({
  actualStrength,
  handleFixStrengthMismatch,
}: {
  actualStrength: 'weak' | 'strong'
  handleFixStrengthMismatch: () => void
}) {
  const shouldBe = actualStrength === 'weak' ? 'strong' : 'weak'
  const {t} = useTranslation()
  return (
    <AlertStrip
      padding={1}
      title={t('inputs.reference.strength-mismatch.title')}
      status="warning"
      data-testid="alert-reference-strength-mismatch"
    >
      <VStack gap={3}>
        <Text as="p" type="supporting" hasCapsize xstyle={mutedStyles.text}>
          <Translate
            t={t}
            i18nKey={
              actualStrength === 'weak'
                ? 'inputs.reference.strength-mismatch.is-weak-description'
                : 'inputs.reference.strength-mismatch.is-strong-description'
            }
          />
        </Text>

        <Text as="p" type="supporting" hasCapsize xstyle={mutedStyles.text}>
          {t(
            shouldBe === 'weak'
              ? 'inputs.reference.strength-mismatch.is-strong-consquences'
              : 'inputs.reference.strength-mismatch.is-weak-consquences',
          )}
        </Text>
        <Button
          mode="ghost"
          onClick={handleFixStrengthMismatch}
          size="large"
          text={t(
            shouldBe === 'weak'
              ? 'inputs.reference.strength-mismatch.weaken-button-label'
              : 'inputs.reference.strength-mismatch.strengthen-button-label',
          )}
          tone="caution"
        />
      </VStack>
    </AlertStrip>
  )
}
