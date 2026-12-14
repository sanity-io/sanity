import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {VStack} from '@astryxdesign/core/VStack'
import {semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {CloseIcon} from '@sanity/icons/Close'
import {DocumentIcon} from '@sanity/icons/Document'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useState} from 'react'
import {IntentLink} from 'sanity/router'

import {Button} from '../../../../../ui-components/button/Button'
import {LayerProvider, StudioCard} from '../../../../astryx'
import {TextWithTone} from '../../../../components/textWithTone/TextWithTone'
import {FormFieldHeaderText} from '../../../../form/components/formField/FormFieldHeaderText'
import {set, unset} from '../../../../form/patch/patch'
import {type ObjectFieldProps} from '../../../../form/types/fieldProps'
import {useSchema} from '../../../../hooks/useSchema'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useDocumentPresence} from '../../../../store/presence/useDocumentPresence'
import {SearchPopover} from '../../../../studio/components/navbar/search/components/SearchPopover'
import {SearchResultItemPreview} from '../../../../studio/components/navbar/search/components/searchResults/item/SearchResultItemPreview'
import {SearchProvider} from '../../../../studio/components/navbar/search/contexts/search/SearchProvider'
import {useWorkspace} from '../../../../studio/workspace'
import {getPublishedId, getVersionFromId} from '../../../../util/draftUtils'
import {tasksLocaleNamespace} from '../../../i18n'
import {type FormMode, type TaskTarget} from '../../../types'
import {CurrentWorkspaceProvider} from '../CurrentWorkspaceProvider'
import {getTargetValue} from '../utils'
import {FieldWrapperRoot} from './FieldWrapper'

// The remove button sits in the preview's status dot position, and shows on hover or focus. The
// preview renders the status dot, so the root hides it with a stylesheet scoped to the root.
const TARGET_ROOT_CSS = `
[data-tasks-target-root] [data-ui='show-on-hover'] {
  opacity: 0;
  position: absolute;
  right: 6px;
  top: 4px;
  display: flex;
}
[data-tasks-target-root]:focus-within,
[data-tasks-target-root]:hover {
  padding-right: 36px;
}
/* Hides the preview status dot, the button will take it's position. */
[data-tasks-target-root]:focus-within [data-testid='compact-preview__status'],
[data-tasks-target-root]:hover [data-testid='compact-preview__status'] {
  opacity: 0;
}
[data-tasks-target-root]:focus-within [data-ui='show-on-hover'],
[data-tasks-target-root]:hover [data-ui='show-on-hover'] {
  transition: opacity 200ms;
  opacity: 1;
}
`

const styles = stylex.create({
  emptyReference: {
    borderColor: {
      'default': null,
      ':hover': semantic['--sanity-color-input-default-hovered-border'],
      ':focus': 'var(--card-focus-ring-color)',
      ':focus-visible': 'var(--card-focus-ring-color)',
    },
    outline: 'none',
  },
  placeholder: {
    color: semantic['--sanity-color-input-default-enabled-placeholder'],
    marginLeft: 3,
  },
  iconBox: {
    paddingInline: 4,
  },
  targetRoot: {
    position: 'relative',
  },
  link: {
    boxShadow: {
      'default': null,
      ':focus': '0 0 0 1px var(--card-focus-ring-color)',
      ':focus-visible': '0 0 0 1px var(--card-focus-ring-color)',
    },
    cursor: 'pointer',
    outline: 'none',
    overflow: 'hidden',
    textDecoration: 'none',
    width: '100%',
  },
})

function Preview(props: {value: TaskTarget; handleRemove: () => void}) {
  const {value, handleRemove} = props
  const documentId = value.document._ref
  const documentType = value.documentType
  const schema = useSchema()
  const schemaType = schema.get(value.documentType)
  const documentPresence = useDocumentPresence(documentId)
  const {t} = useTranslation(tasksLocaleNamespace)

  if (!schemaType) {
    return (
      <TextWithTone tone="neutral">{t('form.input.target.error.schema-not-found')}</TextWithTone>
    )
  }

  const versionId = getVersionFromId(documentId)

  return (
    <StudioCard
      border
      data-tasks-target-root=""
      data-testid="task-target-field-preview"
      radius={2}
      xstyle={styles.targetRoot}
    >
      <style href="sanity-tasks-target-root" precedence="default">
        {TARGET_ROOT_CSS}
      </style>
      <HStack align="center" gap={1} justify="between">
        <StudioCard
          as={IntentLink}
          radius={2}
          xstyle={styles.link}
          data-as="button"
          intent="edit"
          params={{id: getPublishedId(documentId), type: documentType}}
          searchParams={versionId ? [['perspective', versionId]] : undefined}
        >
          <SearchResultItemPreview
            documentType={documentType}
            documentId={value.document._ref}
            layout={'compact'}
            presence={documentPresence}
            schemaType={schemaType}
            showBadge={false}
          />
        </StudioCard>

        <div data-ui="show-on-hover">
          <Button
            icon={CloseIcon}
            mode="bleed"
            onClick={handleRemove}
            tooltipProps={{content: t('form.input.target.buttons.remove.text')}}
          />
        </div>
      </HStack>
    </StudioCard>
  )
}

export function TargetField(
  props: ObjectFieldProps & {
    mode: FormMode
  },
) {
  const [open, setOpen] = useState(false)
  const {dataset, projectId} = useWorkspace()
  const {
    mode,
    inputProps: {onChange},
    value: _propValue,
  } = props

  const value = _propValue as unknown as TaskTarget | undefined

  const handleItemSelect = useCallback(
    (item: {_id: string; _type: string}) => {
      onChange(
        set(
          getTargetValue({
            documentId: item._id,
            documentType: item._type,
            dataset,
            projectId,
          }),
        ),
      )
    },
    [dataset, projectId, onChange],
  )

  const handleRemove = useCallback(() => {
    onChange(unset())
  }, [onChange])

  const handleOpenSearch = useCallback(() => {
    setOpen(true)
  }, [setOpen])

  const handleCloseSearch = useCallback(() => {
    setOpen(false)
  }, [setOpen])

  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') setOpen(true)
  }, [])

  const {t} = useTranslation(tasksLocaleNamespace)

  return (
    <StudioCard borderBottom={mode === 'edit'} paddingBottom={mode === 'edit' ? 4 : 0}>
      <FieldWrapperRoot>
        <LayerProvider zOffset={100}>
          <CurrentWorkspaceProvider>
            <SearchProvider>
              <VStack gap={2}>
                {mode === 'create' && (
                  <div data-ui="fieldHeaderContentBox">
                    <FormFieldHeaderText
                      description={props.description}
                      inputId={props.inputId}
                      title={props.title}
                      validation={props.validation}
                      deprecated={undefined}
                    />
                  </div>
                )}

                {value ? (
                  <Preview value={value} handleRemove={handleRemove} />
                ) : (
                  <StudioCard
                    border
                    radius={2}
                    paddingX={2}
                    paddingY={3}
                    onClick={handleOpenSearch}
                    onKeyDown={handleKeyDown}
                    tabIndex={0}
                    xstyle={styles.emptyReference}
                  >
                    <HStack align="center" gap={1} justify="start">
                      <div {...stylex.props(styles.iconBox)}>
                        <Icon icon={DocumentIcon} size="sm" />
                      </div>
                      <div {...stylex.props(styles.placeholder)}>
                        <TextWithTone tone="neutral" size={1}>
                          {t('form.input.target.search.placeholder')}
                        </TextWithTone>
                      </div>
                    </HStack>
                  </StudioCard>
                )}
              </VStack>
              <SearchPopover
                open={open}
                onClose={handleCloseSearch}
                onItemSelect={handleItemSelect}
                disableIntentLink
              />
            </SearchProvider>
          </CurrentWorkspaceProvider>
        </LayerProvider>
      </FieldWrapperRoot>
    </StudioCard>
  )
}
