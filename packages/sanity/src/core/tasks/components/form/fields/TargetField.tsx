import {semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {CloseIcon} from '@sanity/icons/Close'
import {DocumentIcon} from '@sanity/icons/Document'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useState} from 'react'
import {IntentLink} from 'sanity/router'

import {Box, Card, Flex, Icon, LayerProvider, Text, VStack} from '../../../../../kit'
import {Button} from '../../../../../ui-components/button/Button'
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
import {targetRootMarker} from './TargetField.stylex'

const styles = stylex.create({
  emptyReferenceRoot: {
    borderColor: {
      'default': 'var(--card-border-color)',
      ':hover': semantic['--sanity-color-input-default-hovered-border'],
      ':focus': 'var(--card-focus-ring-color)',
      ':focus-visible': 'var(--card-focus-ring-color)',
    },
    outline: {'default': null, ':focus-visible': 'none'},
  },
  placeholder: {
    color: semantic['--sanity-color-input-default-enabled-placeholder'],
    marginLeft: 3,
  },
  targetRoot: {
    position: 'relative',
    paddingRight: {'default': null, ':hover': 36, ':focus-within': 36},
    // Hides the preview status dot, the button will take its position.
    opacity: {
      'default': null,
      ":hover [data-testid='compact-preview__status']": 0,
      ":focus-within [data-testid='compact-preview__status']": 0,
    },
  },
  showOnHover: {
    position: 'absolute',
    right: 6,
    top: 4,
    display: 'flex',
    opacity: {
      default: 0,
      [stylex.when.ancestor(':hover', targetRootMarker)]: 1,
      [stylex.when.ancestor(':focus-within', targetRootMarker)]: 1,
    },
    transitionProperty: {
      default: null,
      [stylex.when.ancestor(':hover', targetRootMarker)]: 'opacity',
      [stylex.when.ancestor(':focus-within', targetRootMarker)]: 'opacity',
    },
    transitionDuration: {
      default: null,
      [stylex.when.ancestor(':hover', targetRootMarker)]: '200ms',
      [stylex.when.ancestor(':focus-within', targetRootMarker)]: '200ms',
    },
  },
  intentLink: {
    width: '100%',
    overflow: 'hidden',
    boxShadow: {
      'default': null,
      ':focus': '0 0 0 1px var(--card-focus-ring-color)',
      ':focus-visible': '0 0 0 1px var(--card-focus-ring-color)',
    },
    outline: {'default': null, ':focus-visible': 'none'},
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
      <Text as="div" trim={true}>
        {t('form.input.target.error.schema-not-found')}
      </Text>
    )
  }

  const versionId = getVersionFromId(documentId)

  return (
    <Card
      border
      radius={2}
      data-testid="task-target-field-preview"
      className={stylex.props(targetRootMarker).className}
      xstyle={styles.targetRoot}
    >
      <Flex gap={1} alignItems={'center'} justifyContent={'space-between'}>
        <Card
          as={IntentLink}
          radius={2}
          xstyle={styles.intentLink}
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
        </Card>

        <div data-ui="show-on-hover" {...stylex.props(styles.showOnHover)}>
          <Button
            icon={CloseIcon}
            mode="bleed"
            onClick={handleRemove}
            tooltipProps={{content: t('form.input.target.buttons.remove.text')}}
          />
        </div>
      </Flex>
    </Card>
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
    <Card borderBottom={mode === 'edit'} paddingBottom={mode === 'edit' ? 4 : 0}>
      <FieldWrapperRoot>
        <LayerProvider zOffset={100}>
          <CurrentWorkspaceProvider>
            <SearchProvider>
              <VStack gap={2}>
                {mode === 'create' && (
                  <Box data-ui="fieldHeaderContentBox">
                    <FormFieldHeaderText
                      description={props.description}
                      inputId={props.inputId}
                      title={props.title}
                      validation={props.validation}
                      deprecated={undefined}
                    />
                  </Box>
                )}

                {value ? (
                  <Preview value={value} handleRemove={handleRemove} />
                ) : (
                  <Card
                    border
                    xstyle={styles.emptyReferenceRoot}
                    radius={2}
                    paddingX={2}
                    paddingY={3}
                    onClick={handleOpenSearch}
                    onKeyDown={handleKeyDown}
                    tabIndex={0}
                  >
                    <Flex gap={1} justifyContent={'flex-start'} alignItems={'center'}>
                      <Box paddingX={1}>
                        <Icon icon={DocumentIcon} size={1} trim />
                      </Box>
                      <Text size={1} xstyle={styles.placeholder} trim={true}>
                        {t('form.input.target.search.placeholder')}
                      </Text>
                    </Flex>
                  </Card>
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
    </Card>
  )
}
