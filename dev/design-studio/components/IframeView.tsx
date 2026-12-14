import * as stylex from '@stylexjs/stylex'

const styles = stylex.create({
  iframe: {
    borderWidth: 0,
    display: 'block',
    height: '100%',
    width: '100%',
  },
})

export function IFrameView() {
  return <iframe {...stylex.props(styles.iframe)} src="https://www.sanity.io/" title="Sanity" />
}
