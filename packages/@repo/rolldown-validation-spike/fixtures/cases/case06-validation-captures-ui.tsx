import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {Text} from '@sanity/ui'
import {defineField, defineType} from 'sanity'

import styles from '../colocated/articleStyles.module.css'

// Anti-pattern: validation closure directly captures JSX, @sanity/ui, @sanity/icons, and CSS modules
export const case06Schema = defineType({
  name: 'case06Doc',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      validation: (Rule) =>
        Rule.custom((val) => {
          if (val === 'bad-jsx') {
            return (
              <Text className={styles.badge}>
                <WarningOutlineIcon /> Invalid headline
              </Text>
            ) as unknown as string
          }
          return true
        }),
    }),
  ],
})

export default case06Schema
