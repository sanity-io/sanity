import {type ComponentType} from 'react'

import {ChangeFieldPicture} from './ChangeFieldPicture'
import {CleanUpPicture} from './CleanUpPicture'
import {ComparePicture} from './ComparePicture'
import {CreateVariantPicture} from './CreateVariantPicture'
import {DefinitionsPicture} from './DefinitionsPicture'
import {GroupListPicture} from './GroupListPicture'
import {InventoryPicture} from './InventoryPicture'
import {NewDefinitionPicture} from './NewDefinitionPicture'
import {PracticeCopyPicture} from './PracticeCopyPicture'
import {PublishPicture} from './PublishPicture'
import {ReleasePicture} from './ReleasePicture'
import {SelectVariantPicture} from './SelectVariantPicture'

/** The ids of the Content Variants guide pictures. @internal */
export type GuidePictureId =
  | 'definitions'
  | 'new-definition'
  | 'select-variant'
  | 'inventory'
  | 'create-variant'
  | 'change-field'
  | 'compare'
  | 'group-list'
  | 'publish'
  | 'release'
  | 'clean-up'
  | 'practice-copy'

/** Each guide picture by id. @internal */
export const guidePictures: Record<GuidePictureId, ComponentType> = {
  'definitions': DefinitionsPicture,
  'new-definition': NewDefinitionPicture,
  'select-variant': SelectVariantPicture,
  'inventory': InventoryPicture,
  'create-variant': CreateVariantPicture,
  'change-field': ChangeFieldPicture,
  'compare': ComparePicture,
  'group-list': GroupListPicture,
  'publish': PublishPicture,
  'release': ReleasePicture,
  'clean-up': CleanUpPicture,
  'practice-copy': PracticeCopyPicture,
}

/**
 * Whether a plain string (as a guide step stores it) names one of the guide pictures.
 *
 * @internal
 */
export function isGuidePictureId(id: string): id is GuidePictureId {
  return Object.hasOwn(guidePictures, id)
}
