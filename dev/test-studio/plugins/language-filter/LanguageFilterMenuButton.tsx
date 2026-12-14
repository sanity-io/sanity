import {Card} from '@astryxdesign/core/Card'
import {CheckboxInput} from '@astryxdesign/core/CheckboxInput'
import {Icon} from '@astryxdesign/core/Icon'
import {Popover} from '@astryxdesign/core/Popover'
import {Text} from '@astryxdesign/core/Text'
import {ToggleButton} from '@astryxdesign/core/ToggleButton'
import {VStack} from '@astryxdesign/core/VStack'
import {TranslateIcon} from '@sanity/icons/Translate'
import {useCallback, useState} from 'react'
import {type ObjectSchemaType} from 'sanity'

import {type LanguageFilterPluginOptions} from './types'
import {usePaneLanguages} from './usePaneLanguages'

export interface LanguageFilterMenuButtonProps {
  options: LanguageFilterPluginOptions

  schemaType: ObjectSchemaType
}

export function LanguageFilterMenuButton(props: LanguageFilterMenuButtonProps) {
  const {options} = props
  const defaultLanguages = options.supportedLanguages.filter((l) =>
    options.defaultLanguages?.includes(l.id),
  )
  const languageOptions = options.supportedLanguages.filter(
    (l) => !options.defaultLanguages?.includes(l.id),
  )
  const [open, setOpen] = useState(false)
  const {selectableLanguages, selectedLanguages, selectAll, selectNone, toggleLanguage} =
    usePaneLanguages({options})
  const handleToggleAll = useCallback(
    (checked: boolean) => {
      if (checked) {
        selectAll()
      } else {
        selectNone()
      }
    },
    [selectAll, selectNone],
  )

  const allSelected = selectedLanguages.length === selectableLanguages.length

  const content = (
    <VStack isScrollable padding={1}>
      {defaultLanguages.length > 0 && (
        <Card variant="blue" padding={2}>
          <VStack gap={3}>
            <Text type="supporting" weight="semibold" as="div">
              Default language{defaultLanguages.length > 1 && <>s</>}
            </Text>

            {defaultLanguages.map((l) => (
              <Text key={l.id} as="div">
                {l.title}
              </Text>
            ))}
          </VStack>
        </Card>
      )}

      <VStack paddingBlockStart={3} padding={2} gap={2}>
        <VStack paddingBlockEnd={1}>
          <Text type="supporting" weight="semibold" as="div">
            Show translations
          </Text>
        </VStack>

        <CheckboxInput label="All translations" value={allSelected} onChange={handleToggleAll} />

        {languageOptions.map((lang) => (
          <LanguageFilterOption
            key={lang.id}
            id={lang.id}
            onToggle={toggleLanguage}
            selected={selectedLanguages.includes(lang.id)}
            title={lang.title}
          />
        ))}
      </VStack>
    </VStack>
  )

  return (
    <Popover label="Language filter" content={content} isOpen={open} onOpenChange={setOpen}>
      <ToggleButton
        icon={<Icon icon={TranslateIcon} />}
        isIconOnly
        label="Language filter"
        isPressed={open}
        onPressedChange={setOpen}
      />
    </Popover>
  )
}

function LanguageFilterOption(props: {
  id: string
  onToggle: (id: string) => void
  selected: boolean
  title: string
}) {
  const {id, onToggle, selected, title} = props

  const handleChange = useCallback(() => {
    onToggle(id)
  }, [id, onToggle])

  return <CheckboxInput label={title} value={selected} onChange={handleChange} />
}
