/**
 * Private internals of `sanity/structure`, at the path Studio v7 exports them from, so one plugin
 * version can import them on v6 and v7. Each export re-exports the module that implements it on v6,
 * never a copy of it.
 *
 * Every export can change or disappear in any release, including patch releases, without notice,
 * without a deprecation period and without being mentioned in the changelog. The contract of
 * `sanity/_dangerously_use_private_internals_that_do_not_follow_semver` applies here too.
 */

export {ComponentBuilder} from '../../structure/structureBuilder/Component'
export {DocumentBuilder} from '../../structure/structureBuilder/Document'
export {DocumentListBuilder} from '../../structure/structureBuilder/DocumentList'
export {DocumentListItemBuilder} from '../../structure/structureBuilder/DocumentListItem'
export {DocumentTypeListBuilder} from '../../structure/structureBuilder/DocumentTypeList'
export {GenericListBuilder} from '../../structure/structureBuilder/GenericList'
export {InitialValueTemplateItemBuilder} from '../../structure/structureBuilder/InitialValueTemplateItem'
export {ListBuilder} from '../../structure/structureBuilder/List'
export {ListItemBuilder} from '../../structure/structureBuilder/ListItem'
export {MenuItemBuilder} from '../../structure/structureBuilder/MenuItem'
export {MenuItemGroupBuilder} from '../../structure/structureBuilder/MenuItemGroup'
export {ComponentViewBuilder} from '../../structure/structureBuilder/views/ComponentView'
export {FormViewBuilder} from '../../structure/structureBuilder/views/FormView'
export {GenericViewBuilder} from '../../structure/structureBuilder/views/View'
export {
  type BaseResolvedPaneNode,
  type StructureToolContextValue,
  type StructureToolFeatures,
  type StructureToolPaneActionHandler,
} from '../../structure/types'
