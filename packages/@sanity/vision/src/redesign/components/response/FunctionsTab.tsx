import {Badge} from '@astryxdesign/core/Badge'
import {Button} from '@astryxdesign/core/Button'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {IconButton} from '@astryxdesign/core/IconButton'
import {VStack} from '@astryxdesign/core/VStack'
import {TrashIcon} from '@sanity/icons/Trash'
import {useMemo} from 'react'
import {useTranslation} from 'sanity/i18n'

import {useVisionTelemetry} from '../../../__telemetry__/useVisionTelemetry'
import {visionLocaleNamespace} from '../../../i18n'
import {layoutStyles} from '../../../ui/layout'
import {VisionCard} from '../../../ui/VisionCard'
import {VisionLabel} from '../../../ui/VisionLabel'
import {VisionText} from '../../../ui/VisionText'
import {type VisionSavedFunction} from '../../store/types'
import {cx} from '../../util/cx'
import {
  declarationInsertion,
  describeBody,
  describeSignature,
  type FunctionDeclaration,
  isSameDeclaration,
  parseDeclaration,
  type TextRange,
} from '../../util/groqFunctions'
import {EXTRACT_FUNCTION_SHORTCUT} from '../../util/shortcuts'
import * as styles from '../redesign.module.css'
import {VisionTooltip} from '../VisionTooltip'

const DECLARATION_EXAMPLE = 'fn my::author($ref) = $ref->{name, "slug": slug.current};'

/** A change to the query, in positions of the query as it is */
export interface QueryEdit {
  from: number
  to: number
  insert: string
}

export interface FunctionsTabProps {
  query: string
  /** The query's declarations of custom functions */
  declarations: FunctionDeclaration[]
  library: readonly VisionSavedFunction[]
  onSave: (fn: VisionSavedFunction) => void
  onRemove: (id: string) => void
  /** Changes the query in the editor */
  onEdit: (edit: QueryEdit) => void
  /** Selects part of the query in the editor */
  onReveal: (range: TextRange) => void
}

function FunctionPreview({signature, body}: {signature: string; body: string}) {
  return (
    <VStack gap={2}>
      <VStack className={styles.previewCode}>
        <VisionText code preserveWhitespace size={1}>
          {signature}
        </VisionText>
      </VStack>
      <VStack className={styles.previewCode}>
        <VisionText code preserveWhitespace size={0}>
          {body}
        </VisionText>
      </VStack>
    </VStack>
  )
}

function DeclaredFunction(props: {
  declaration: FunctionDeclaration
  saved: VisionSavedFunction | undefined
  onSave: FunctionsTabProps['onSave']
  onReveal: FunctionsTabProps['onReveal']
}) {
  const {declaration, saved, onSave, onReveal} = props
  const {t} = useTranslation(visionLocaleNamespace)
  const telemetry = useVisionTelemetry()
  const upToDate = saved !== undefined && isSameDeclaration(saved.declaration, declaration.text)

  return (
    <HStack align="center" data-testid="vision-declared-function" gap={2}>
      <VisionCard
        aria-label={t('vision.functions.reveal', {name: declaration.id})}
        as="button"
        className={cx(styles.lintFindingButton, styles.shrinkable)}
        onClick={() => {
          telemetry.functionUsed('reveal')
          onReveal(declaration.range)
        }}
        paddingX={3}
        paddingY={2}
        radius={2}
        type="button"
        xstyle={layoutStyles.grow}
      >
        <FunctionPreview
          body={describeBody(declaration)}
          signature={describeSignature(declaration)}
        />
      </VisionCard>
      <VStack paddingInlineEnd={2} xstyle={layoutStyles.noShrink}>
        {upToDate ? (
          <Badge
            label={t('vision.functions.saved')}
            variant="success"
            data-testid="vision-function-saved"
          />
        ) : (
          <Button
            label={saved ? t('vision.functions.update') : t('vision.functions.save')}
            variant="secondary"
            size="sm"
            data-testid="vision-function-save"
            onClick={() => {
              telemetry.functionUsed('save')
              onSave({id: declaration.id, declaration: declaration.text})
            }}
          />
        )}
      </VStack>
    </HStack>
  )
}

function LibraryFunction(props: {
  saved: VisionSavedFunction
  query: string
  declared: FunctionDeclaration | undefined
  onEdit: FunctionsTabProps['onEdit']
  onRemove: FunctionsTabProps['onRemove']
}) {
  const {saved, query, declared, onEdit, onRemove} = props
  const {t} = useTranslation(visionLocaleNamespace)
  const telemetry = useVisionTelemetry()
  const parsed = useMemo(() => parseDeclaration(saved.declaration), [saved.declaration])

  let action = null
  if (parsed && !declared) {
    action = (
      <Button
        label={t('vision.functions.add')}
        variant="secondary"
        size="sm"
        data-testid="vision-function-add"
        onClick={() => {
          telemetry.functionUsed('insert')
          onEdit(declarationInsertion(query, saved.declaration))
        }}
      />
    )
  } else if (parsed && declared && !isSameDeclaration(declared.text, saved.declaration)) {
    action = (
      <Button
        label={t('vision.functions.replace')}
        variant="secondary"
        size="sm"
        data-testid="vision-function-replace"
        onClick={() => {
          telemetry.functionUsed('replace')
          onEdit({...declared.range, insert: saved.declaration})
        }}
      />
    )
  } else if (declared) {
    action = <Badge label={t('vision.functions.declared')} data-testid="vision-function-declared" />
  }

  return (
    <HStack align="center" data-testid="vision-library-function" gap={2}>
      <VStack
        paddingInline={3}
        paddingBlock={2}
        xstyle={[layoutStyles.minWidth0, layoutStyles.grow]}
      >
        <FunctionPreview
          body={parsed ? describeBody(parsed) : saved.declaration}
          signature={parsed ? describeSignature(parsed) : saved.id}
        />
      </VStack>
      <HStack align="center" gap={1} paddingInlineEnd={1} xstyle={layoutStyles.noShrink}>
        {action}
        <VisionTooltip content={t('vision.functions.remove')} placement="top">
          <IconButton
            label={t('vision.functions.remove')}
            variant="destructive"
            icon={<Icon icon={TrashIcon} />}
            size="sm"
            data-testid="vision-function-remove"
            onClick={() => {
              telemetry.functionUsed('remove')
              onRemove(saved.id)
            }}
          />
        </VisionTooltip>
      </HStack>
    </HStack>
  )
}

/**
 * The custom functions the query declares, each of which can go to the library, and the library,
 * whose functions can be declared in the query (or put back over a declaration that differs)
 */
export function FunctionsTab(props: FunctionsTabProps) {
  const {query, declarations, library, onSave, onRemove, onEdit, onReveal} = props
  const {t} = useTranslation(visionLocaleNamespace)
  const savedById = useMemo(() => new Map(library.map((saved) => [saved.id, saved])), [library])
  const declaredById = useMemo(() => {
    const byId = new Map<string, FunctionDeclaration>()
    for (const declaration of declarations) {
      if (!byId.has(declaration.id)) byId.set(declaration.id, declaration)
    }
    return byId
  }, [declarations])

  return (
    <VStack data-testid="vision-functions" padding={3}>
      <VStack gap={5}>
        <VStack gap={2}>
          <VisionLabel muted size={0}>
            {t('vision.functions.query.title')}
          </VisionLabel>
          {declarations.length === 0 ? (
            <VStack gap={3}>
              <VisionText muted size={1} as="div">
                {t('vision.functions.query.empty', {
                  shortcut: EXTRACT_FUNCTION_SHORTCUT.keys.join('+'),
                })}
              </VisionText>
              <VisionText code preserveWhitespace size={1}>
                {DECLARATION_EXAMPLE}
              </VisionText>
            </VStack>
          ) : (
            declarations.map((declaration) => (
              <DeclaredFunction
                declaration={declaration}
                key={`${declaration.id}:${declaration.range.from}`}
                onReveal={onReveal}
                onSave={onSave}
                saved={savedById.get(declaration.id)}
              />
            ))
          )}
        </VStack>
        <VStack gap={2}>
          <VisionLabel muted size={0}>
            {t('vision.functions.library.title')}
          </VisionLabel>
          <VisionText muted size={1} as="div">
            {library.length === 0
              ? t('vision.functions.library.empty')
              : t('vision.functions.library.description')}
          </VisionText>
          {library.map((saved) => (
            <LibraryFunction
              declared={declaredById.get(saved.id)}
              key={saved.id}
              onEdit={onEdit}
              onRemove={onRemove}
              query={query}
              saved={saved}
            />
          ))}
        </VStack>
      </VStack>
    </VStack>
  )
}
