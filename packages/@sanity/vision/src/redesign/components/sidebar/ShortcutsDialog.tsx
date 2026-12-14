import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {useTranslation} from 'sanity/i18n'

import {visionLocaleNamespace} from '../../../i18n'
import {VisionKeys} from '../../../ui/VisionKeys'
import {VisionText} from '../../../ui/VisionText'
import {useVisionActor} from '../../store/VisionActorContext'
import {
  EDITOR_SHORTCUTS,
  VISION_SHORTCUT_LIST,
  VISION_TAB_SHORTCUT_LIST,
} from '../../util/shortcuts'
import {VisionDialog} from '../VisionDialog'

const VSCODE_TAB_KEYS = VISION_TAB_SHORTCUT_LIST.map(({vscodeKeys}) => vscodeKeys.join('+')).join(
  ', ',
)

function ShortcutRow({keys, label}: {keys: string[]; label: string}) {
  return (
    <HStack align="center" gap={3} justify="between">
      <VisionText size={1} as="div">
        {label}
      </VisionText>
      <VisionKeys keys={keys} />
    </HStack>
  )
}

export function ShortcutsDialog() {
  const {t} = useTranslation(visionLocaleNamespace)
  const actorRef = useVisionActor()
  const close = () => actorRef.send({type: 'dialog.close'})

  return (
    <VisionDialog
      data-testid="vision-shortcuts-dialog"
      header={t('vision.shortcuts.title')}
      id="vision-shortcuts-dialog"
      onClickOutside={close}
      onClose={close}
      width={0}
    >
      <VStack padding={5}>
        <VStack gap={5}>
          {[...VISION_SHORTCUT_LIST, ...VISION_TAB_SHORTCUT_LIST].map((shortcut) => (
            <ShortcutRow
              key={shortcut.labelKey}
              keys={shortcut.keys}
              label={t(shortcut.labelKey)}
            />
          ))}
          <VisionText muted size={1} as="div">
            {t('vision.shortcuts.tabs-app-window', {keys: VSCODE_TAB_KEYS})}
          </VisionText>
          {EDITOR_SHORTCUTS.map((shortcut) => (
            <ShortcutRow
              key={shortcut.labelKey}
              keys={shortcut.keys}
              label={t(shortcut.labelKey)}
            />
          ))}
          <VisionText muted size={1} as="div">
            {t('vision.shortcuts.leave-editor')}
          </VisionText>
          <ShortcutRow keys={['Esc']} label={t('vision.shortcuts.close')} />
        </VStack>
      </VStack>
    </VisionDialog>
  )
}
