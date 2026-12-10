// The one upsell card, used wherever the locale limit stops an action (coverage header, locales list).
import {LockIcon} from '@sanity/icons/Lock'
import {Badge, Box, Button, Card, Flex, Stack, Text} from '@sanity/ui'

import {upsellFor, useLocalizationPlan} from './plan'

export function UpsellCard() {
  const {plan, setPlan} = useLocalizationPlan()
  const upsell = upsellFor(plan)
  if (!upsell) return null

  // Mock: "Add to plan" unlocks for this session; "Upgrade to Growth" moves Free to Growth without the add-on.
  const next =
    plan.tier === 'free'
      ? {tier: 'growth' as const, localeAddOn: false}
      : {...plan, localeAddOn: true}

  return (
    <Card padding={3} radius={2} border tone="primary" data-testid="localization-upsell">
      <Flex gap={3} align="flex-start">
        <Box paddingTop={1}>
          <Text size={1}>
            <LockIcon />
          </Text>
        </Box>
        <Stack gap={3} flex={1}>
          <Flex gap={2} align="center">
            <Text size={1} weight="semibold">
              {upsell.title}
            </Text>
            <Badge>new</Badge>
          </Flex>
          <Text size={1} muted>
            {upsell.body}
          </Text>
          {setPlan && (
            <Flex>
              <Button
                mode="default"
                tone="primary"
                text={upsell.action}
                onClick={() => setPlan(next)}
              />
            </Flex>
          )}
        </Stack>
      </Flex>
    </Card>
  )
}
