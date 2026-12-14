import {Card} from '@astryxdesign/core/Card'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {InfoFilledIcon} from '@sanity/icons/InfoFilled'
import {type ReactNode} from 'react'
import {InlineCode, Translate, useTranslation} from 'sanity/i18n'

export function TranslateExample() {
  const {t} = useTranslation('testStudio')
  return (
    <Card padding={5}>
      <VStack gap={5}>
        <Text as="div">{t('use-translation.with-html')}</Text>
        <Text as="div">
          {t('use-translation.interpolation-example', {
            spaces: 'spaces',
            doesNot: 'does not have spaces',
          })}
        </Text>
        <Text as="div">
          {t('translate.with-formatter', {
            countries: ['Norway', 'Denmark', 'Sweden'],
          })}
        </Text>
        <Text as="div">
          <Translate t={t} i18nKey="use-translation.with-html" components={{code: InlineCode}} />
        </Text>
        <Text as="div">
          <Translate
            t={t}
            i18nKey="translate.example"
            components={{Icon: InfoFilledIconComponent, Red, Bold}}
            values={{
              keyword: 'something',
              duration: '30',
            }}
          />
        </Text>
        <Text as="div">
          <Translate
            t={t}
            i18nKey="translate.with-xml-in-value"
            values={{
              value: '<svg>hello</svg>',
            }}
          />
        </Text>

        <Text as="div">
          <Translate
            t={t}
            i18nKey="use-translation.interpolation-example"
            values={{
              spaces: 'spaces',
              doesNot: 'does not have spaces',
            }}
          />
        </Text>

        <Text weight="bold" as="div">
          Broken translations (should fall back gracefully, not crash):
        </Text>

        <Text as="div">
          Missing self-closing:{' '}
          <Translate t={t} i18nKey="translate.missing-self-closing" components={{}} />
        </Text>
        <Text as="div">
          Missing wrapping: <Translate t={t} i18nKey="translate.missing-wrapping" components={{}} />
        </Text>
        <Text as="div">
          Mismatched component (issue #12617):{' '}
          <Translate
            t={t}
            i18nKey="translate.mismatched-component"
            components={{VersionBadge}}
            values={{title: 'My Release'}}
          />
        </Text>
      </VStack>
    </Card>
  )
}

function VersionBadge({children}: {children?: ReactNode}) {
  return <span style={{fontWeight: 'bold'}}>{children}</span>
}
function Red({children}: {children?: ReactNode}) {
  return <span style={{color: 'red'}}>{children}</span>
}
function Bold({children}: {children?: ReactNode}) {
  return <b>{children}</b>
}
function InfoFilledIconComponent() {
  return <Icon color="secondary" icon={InfoFilledIcon} />
}
