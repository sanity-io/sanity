/**
 * Known variant conditions for the Brew & Bean coffee shop, offered as pickers when a variant is
 * created. Keeps every key and value the dataset's variant definitions already use.
 */
export const coffeeShopVariantConditions = [
  {
    name: 'audience',
    title: 'Audience',
    description: 'Who the visitor is, used to personalize content and offers.',
    values: [
      {
        value: 'returning',
        title: 'Returning visitor',
        description: 'Has visited or ordered before.',
      },
      {
        value: 'vip',
        title: 'VIP / loyalty member',
        description: 'Member of the loyalty program.',
      },
      {
        value: 'local',
        title: 'Local regular (pickup)',
        description: 'Picks up orders at the roastery.',
      },
      {
        value: 'monthly-subscription',
        title: 'Monthly subscriber',
        description:
          'Has an active monthly coffee subscription, eligible for subscriber discounts.',
      },
    ],
  },
  {
    name: 'experiment',
    title: 'Experiment',
    description: 'The A/B test the visitor is enrolled in.',
    values: [{value: 'hero-copy', title: 'Hero copy'}],
  },
  {
    name: 'treatment',
    title: 'Treatment',
    description: 'The test arm the visitor was assigned to.',
    values: [{value: 'b', title: 'Treatment B'}],
  },
]
