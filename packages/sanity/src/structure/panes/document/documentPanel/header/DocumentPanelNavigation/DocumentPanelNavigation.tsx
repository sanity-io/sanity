import {useWorkspace} from 'sanity'
import {useTranslation} from 'sanity/i18n'
import {Box, Flex, Text} from 'ui5'

import {structureLocaleNamespace} from '../../../../../i18n'
import {AgentChangesBadge} from './badges/AgentChangesBadge'
import {useNavigationBadges} from './badges/useNavigationBadges'
import {DocumentScheduledDraftsMenu} from './scheduledDrafts/DocumentScheduledDraftsMenu'
import {DocumentVariantsMenu} from './variants/DocumentVariantsMenu'
import {DocumentVersionMenu} from './versions/DocumentVersionMenu'

/** Names the control after it: what the pill picks. */
function NavigationLabel(props: {testId: string; text: string}) {
  return (
    // 8px to its pill: the row's 4px gap plus 4px here
    <Box paddingRight={1}>
      <Text data-testid={props.testId} muted size={1}>
        {props.text}
      </Text>
    </Box>
  )
}

/**
 * The navigation on the left of the document header, shown when variants or the document group
 * inventory are enabled: the variants menu, the versions menu (Published, Draft and the releases
 * of the selected variant, in one menu), the scheduled drafts menu, and the current user's agent
 * bundle. The releases menu it replaced is kept, unused; the Published and Draft badges went.
 * A label before each picker says what it picks: "Variant" and "Version".
 *
 * @internal
 */
export function DocumentPanelNavigation() {
  const {beta} = useWorkspace()
  const {t} = useTranslation(structureLocaleNamespace)
  const {agent, draft, navigate, published} = useNavigationBadges()

  return (
    <Flex alignItems="center" data-tour-anchor="document-header-navigation" flexShrink={0} gap={1}>
      {beta?.variants?.enabled ? (
        <>
          <NavigationLabel
            testId="document-panel-navigation-label-variant"
            text={t('document-panel-navigation.label.variant')}
          />
          <DocumentVariantsMenu labelled />
        </>
      ) : null}
      <NavigationLabel
        testId="document-panel-navigation-label-version"
        text={t('document-panel-navigation.label.version')}
      />
      <DocumentVersionMenu draft={draft} navigate={navigate} published={published} />
      <DocumentScheduledDraftsMenu />
      {agent ? <AgentChangesBadge agent={agent} navigate={navigate} /> : null}
    </Flex>
  )
}
