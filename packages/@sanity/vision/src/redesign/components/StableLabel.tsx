import * as styles from './redesign.module.css'

export interface StableLabelProps {
  /** The text shown */
  value: string
  /** Every text the label can show, including `value` */
  labels: readonly string[]
}

/**
 * A label as wide as the widest text it can show, like a native select: a button whose label
 * swaps (Fetch and Stop, the name of the shown view) keeps its width, so nothing beside it moves.
 * The other texts take up room without being seen or read.
 */
export function StableLabel({value, labels}: StableLabelProps) {
  const texts = labels.includes(value) ? labels : [value, ...labels]
  return (
    <span className={styles.stableLabel}>
      {[...new Set(texts)].map((text) => (
        <span aria-hidden={text === value ? undefined : true} key={text}>
          {text}
        </span>
      ))}
    </span>
  )
}
