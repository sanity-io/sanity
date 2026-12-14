import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {Translate, useTranslation} from 'sanity/i18n'

import {isRecord} from '../../../core/util/isRecord'
import {Pane} from '../../components/pane/Pane'
import {PaneContent} from '../../components/pane/PaneContent'
import {PaneHeader} from '../../components/pane/PaneHeader'
import {structureLocaleNamespace} from '../../i18n'

const styles = stylex.create({
  content: {
    padding: primitives['--sanity-space-4'],
  },
})

interface UnknownPaneProps {
  isSelected: boolean
  pane: unknown
  paneKey: string
}

/**
 * @internal
 */
export function UnknownPane(props: UnknownPaneProps) {
  const {isSelected, pane, paneKey} = props
  const type = (isRecord(pane) && pane.type) || null
  const {t} = useTranslation(structureLocaleNamespace)
  return (
    <Pane id={paneKey} selected={isSelected}>
      <PaneHeader title={t('panes.unknown-pane-type.title')} />
      <PaneContent>
        <div {...stylex.props(styles.content)}>
          {typeof type === 'string' ? (
            <Text as="p" color="secondary" hasCapsize type="body">
              <Translate
                t={t}
                i18nKey="panes.unknown-pane-type.unknown-type.text"
                values={{type}}
              />
            </Text>
          ) : (
            <Text as="p" color="secondary" hasCapsize type="body">
              <Translate t={t} i18nKey="panes.unknown-pane-type.missing-type.text" />
            </Text>
          )}
        </div>
      </PaneContent>
    </Pane>
  )
}
