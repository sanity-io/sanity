import {TrashIcon} from '@sanity/icons/Trash'
import {useMemo} from 'react'
import {
  Badge,
  Box,
  Button,
  Card,
  Code,
  Flex,
  IconButton,
  Label,
  Stack,
  Text,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
import {useTranslation} from 'sanity/i18n'

import {useVisionTelemetry} from '../../../__telemetry__/useVisionTelemetry'
import {visionLocaleNamespace} from '../../../i18n'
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
    <Stack gap={2}>
      <Box className={styles.previewCode}>
        <Code size={1} trim>
          {signature}
        </Code>
      </Box>
      <Box className={styles.previewCode}>
        <Code size={0} trim>
          {body}
        </Code>
      </Box>
    </Stack>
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
    <Flex alignItems="center" data-testid="vision-declared-function" gap={2}>
      <Card
        aria-label={t('vision.functions.reveal', {name: declaration.id})}
        as="button"
        className={cx(styles.lintFindingButton, styles.shrinkable)}
        flex={1}
        onClick={() => {
          telemetry.functionUsed('reveal')
          onReveal(declaration.range)
        }}
        paddingX={3}
        paddingY={2}
        radius={2}
        type="button"
      >
        <FunctionPreview
          body={describeBody(declaration)}
          signature={describeSignature(declaration)}
        />
      </Card>
      <Box flexShrink={0} paddingRight={2}>
        {upToDate ? (
          <Badge data-testid="vision-function-saved" fontSize={0} tone="positive">
            {t('vision.functions.saved')}
          </Badge>
        ) : (
          <Button
            padding={2}
            data-testid="vision-function-save"
            // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
            level="secondary"
            onClick={() => {
              telemetry.functionUsed('save')
              onSave({id: declaration.id, declaration: declaration.text})
            }}
            text={saved ? t('vision.functions.update') : t('vision.functions.save')}
          />
        )}
      </Box>
    </Flex>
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
        padding={2}
        data-testid="vision-function-add"
        // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
        level="secondary"
        onClick={() => {
          telemetry.functionUsed('insert')
          onEdit(declarationInsertion(query, saved.declaration))
        }}
        text={t('vision.functions.add')}
      />
    )
  } else if (parsed && declared && !isSameDeclaration(declared.text, saved.declaration)) {
    action = (
      <Button
        padding={2}
        data-testid="vision-function-replace"
        // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
        level="secondary"
        onClick={() => {
          telemetry.functionUsed('replace')
          onEdit({...declared.range, insert: saved.declaration})
        }}
        text={t('vision.functions.replace')}
      />
    )
  } else if (declared) {
    action = (
      <Badge data-testid="vision-function-declared" fontSize={0}>
        {t('vision.functions.declared')}
      </Badge>
    )
  }

  return (
    <Flex alignItems="center" data-testid="vision-library-function" gap={2}>
      <Box flexBasis="0%" flexGrow={1} minWidth="0" paddingX={3} paddingY={2}>
        <FunctionPreview
          body={parsed ? describeBody(parsed) : saved.declaration}
          signature={parsed ? describeSignature(parsed) : saved.id}
        />
      </Box>
      <Flex alignItems="center" flexShrink={0} gap={1} paddingRight={1}>
        {action}
        <VisionTooltip content={t('vision.functions.remove')} placement="top">
          <IconButton
            aria-label={t('vision.functions.remove')}
            data-testid="vision-function-remove"
            icon={TrashIcon}
            // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
            level="tertiary"
            onClick={() => {
              telemetry.functionUsed('remove')
              onRemove(saved.id)
            }}
            tone="critical"
          />
        </VisionTooltip>
      </Flex>
    </Flex>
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
    <Box data-testid="vision-functions" padding={3}>
      <Stack gap={4}>
        <Stack gap={2}>
          <Label muted size={0}>
            {t('vision.functions.query.title')}
          </Label>
          {declarations.length === 0 ? (
            <Stack gap={3}>
              <Text muted size={1} as="div" trim={true}>
                {t('vision.functions.query.empty', {
                  shortcut: EXTRACT_FUNCTION_SHORTCUT.keys.join('+'),
                })}
              </Text>
              <Code size={1} trim>
                {DECLARATION_EXAMPLE}
              </Code>
            </Stack>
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
        </Stack>
        <Stack gap={2}>
          <Label muted size={0}>
            {t('vision.functions.library.title')}
          </Label>
          <Text muted size={1} as="div" trim={true}>
            {library.length === 0
              ? t('vision.functions.library.empty')
              : t('vision.functions.library.description')}
          </Text>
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
        </Stack>
      </Stack>
    </Box>
  )
}
