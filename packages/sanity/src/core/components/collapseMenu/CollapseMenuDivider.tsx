import * as stylex from '@stylexjs/stylex'

const styles = stylex.create({
  collapseMenuDivider: {
    borderRightWidth: 1,
    borderRightStyle: 'solid',
    borderRightColor: 'var(--card-border-color)',
    height: 'auto',
  },
  hidden: {
    opacity: 0,
  },
})

interface CollapseMenuDividerProps {
  hidden?: boolean
}

export function CollapseMenuDivider(props: CollapseMenuDividerProps) {
  const {hidden, ...rest} = props

  return (
    <div
      {...stylex.props(styles.collapseMenuDivider, hidden && styles.hidden)}
      data-ui="CollapseMenuDivider"
      data-hidden={hidden ? '' : undefined}
      {...rest}
    />
  )
}
