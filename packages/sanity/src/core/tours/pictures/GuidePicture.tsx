import {type GuidePictureId, guidePictures} from './guidePictures'

/**
 * Draws the guide picture with the given id. Decorative (`aria-hidden`).
 *
 * @internal
 */
export function GuidePicture(props: {id: GuidePictureId}) {
  const Picture = guidePictures[props.id]
  return <Picture />
}
