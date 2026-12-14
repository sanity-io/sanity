import {type CurrentUser} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {useCallback} from 'react'
import {Text, Flex} from 'ui5'

import {specificity} from '../../../../../kit/specificity.stylex'
import {CommandList} from '../../../../components/commandList/CommandList'
import {LoadingBlock} from '../../../../components/loadingBlock/LoadingBlock'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {Translate} from '../../../../i18n/Translate'
import {supportsTouch} from '../../../../util/supportsTouch'
import {INLINE_PREVIEW_HEIGHT, NewDocumentListOption} from './NewDocumentListOption'
import {type NewDocumentOption, type PreviewLayout} from './types'

const styles = stylex.create({
  contentFlex: {
    minHeight: {default: null, [specificity.outrank]: 100},
  },
})

export interface NewDocumentListProps {
  currentUser: CurrentUser | null
  loading: boolean
  onDocumentClick: () => void
  options: NewDocumentOption[]
  preview: PreviewLayout
  searchQuery: string
  textInputElement: HTMLInputElement | null
}

export function NewDocumentList(props: NewDocumentListProps) {
  const {currentUser, loading, onDocumentClick, options, preview, searchQuery, textInputElement} =
    props
  const {t} = useTranslation()
  const hasOptions = options.length > 0 && !loading

  const handleDocumentClick = useCallback(() => {
    onDocumentClick()
  }, [onDocumentClick])

  const getItemDisabled = useCallback(
    (index: number) => options[index]?.hasPermission ?? true,
    [options],
  )

  const renderItem = useCallback(
    (item: NewDocumentOption) => {
      return (
        <NewDocumentListOption
          key={item.id}
          currentUser={currentUser}
          onClick={handleDocumentClick}
          option={item}
          preview={preview}
        />
      )
    },
    [currentUser, handleDocumentClick, preview],
  )

  // Render loading state
  if (loading) {
    return <LoadingBlock showText />
  }

  // Render no search results state
  if (!hasOptions && searchQuery) {
    return (
      <Flex
        alignItems="center"
        className={stylex.props(styles.contentFlex).className}
        flexBasis="0%"
        flexGrow={1}
        height="100%"
        justifyContent="center"
        padding={4}
      >
        <Text align="center" muted size={1} as="div" trim={true}>
          <Translate t={t} i18nKey="new-document.no-results" values={{searchQuery}} />
        </Text>
      </Flex>
    )
  }

  // Render no options state
  if (!hasOptions) {
    return (
      <Flex
        alignItems="center"
        className={stylex.props(styles.contentFlex).className}
        flexBasis="0%"
        flexGrow={1}
        height="100%"
        justifyContent="center"
        padding={4}
      >
        <Text align="center" muted size={1} as="div" trim={true}>
          {t('new-document.no-document-types-found')}
        </Text>
      </Flex>
    )
  }

  return (
    <CommandList
      activeItemDataAttr="data-hovered"
      ariaLabel={t('new-document.new-document-aria-label')}
      autoFocus={supportsTouch ? undefined : 'input'}
      getItemDisabled={getItemDisabled}
      inputElement={textInputElement}
      itemHeight={INLINE_PREVIEW_HEIGHT}
      items={options}
      overscan={5}
      padding={preview === 'inline' ? 1 : 2}
      paddingBottom={0}
      renderItem={renderItem}
    />
  )
}
