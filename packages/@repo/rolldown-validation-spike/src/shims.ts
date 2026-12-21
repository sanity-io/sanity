/**
 * Code strings for virtual Rolldown shim/stub modules used across extraction techniques.
 * Kept isolated here so tests can inspect both shimmed and unshimmed builds cleanly.
 */

export const HEADLESS_SANITY_SHIM_CODE = /* js */ `
export const defineType = (t) => t
export const defineField = (f) => f
export const defineArrayMember = (m) => m
export const defineConfig = (c) => c
export const definePlugin = (p) => (typeof p === 'function' ? p : () => p)
export const defineSingleton = (s) => s
export const typed = (v) => v
export const ALL_FIELDS_GROUP = { name: 'all-fields', hidden: true }

export const isTypedObject = (v) => typeof v === 'object' && v !== null && '_type' in v && typeof v._type === 'string'
export const isKeyedObject = (v) => typeof v === 'object' && v !== null && '_key' in v && typeof v._key === 'string'
export const isReference = (v) => typeof v === 'object' && v !== null && '_ref' in v && typeof v._ref === 'string'
export const isImage = (v) => isTypedObject(v) && v._type === 'image'
export const isFile = (v) => isTypedObject(v) && v._type === 'file'
export const isSlug = (v) => isTypedObject(v) && v._type === 'slug'
export const isDocumentSchemaType = (t) => Boolean(t && typeof t === 'object' && (t.name === 'document' || (t.type && isDocumentSchemaType(t.type))))

// UI-only helpers kept as throwing stubs so Technique 1b / 2 link without crashing at import,
// while Technique 3's static + chunk audit rejects any live reference inside validation.
export const set = () => { throw new Error('[headless-sanity] Form patch helper set() is unsupported in validation') }
export const unset = () => { throw new Error('[headless-sanity] Form patch helper unset() is unsupported in validation') }
export const setIfMissing = () => { throw new Error('[headless-sanity] Form patch helper setIfMissing() is unsupported in validation') }
export const useClient = () => { throw new Error('[headless-sanity] React hook useClient() is unsupported in validation') }
export const useFormValue = () => { throw new Error('[headless-sanity] React hook useFormValue() is unsupported in validation') }
export const usePerspective = () => { throw new Error('[headless-sanity] React hook usePerspective() is unsupported in validation') }
export const BlockEditor = () => { throw new Error('[headless-sanity] Studio UI component BlockEditor is unsupported in validation') }
`

export const HEADLESS_MEDIA_LIBRARY_SHIM_CODE = /* js */ `
export const defineVideoField = (definition) => ({ ...definition, type: 'sanity.video' })
export const mediaLibrary = () => ({ name: 'sanity/media-library' })
`

export const HEADLESS_PLUGIN_NOOP_SHIM_CODE = (pluginName: string) => /* js */ `
const noop = () => ({ name: ${JSON.stringify(pluginName)} })
export const structureTool = noop
export const deskTool = noop
export const visionTool = noop
export const presentationTool = noop
export const defineIncomingReferenceDecoration = () => ({})
export const isIncomingReferenceCreation = () => false
export const usePaneRouter = () => { throw new Error('[headless-sanity] usePaneRouter() is unsupported in validation') }
export const IntentLink = () => { throw new Error('[headless-sanity] IntentLink is unsupported in validation') }
export const useIntentLink = () => { throw new Error('[headless-sanity] useIntentLink() is unsupported in validation') }
export const usePresentationNavigate = () => { throw new Error('[headless-sanity] usePresentationNavigate() is unsupported in validation') }
export const usePresentationParams = () => { throw new Error('[headless-sanity] usePresentationParams() is unsupported in validation') }
export const useActiveWorkspace = () => { throw new Error('[headless-sanity] useActiveWorkspace() is unsupported in validation') }
export const useZIndex = () => 1
export const FormInput = () => null
export const MemberField = () => null
export const ObjectInputMembers = () => null
export const useDocumentPane = () => { throw new Error('[headless-sanity] useDocumentPane() is unsupported in validation') }
export const getPublishedId = (id) => (typeof id === 'string' && id.startsWith('drafts.') ? id.slice(7) : id)
`

/**
 * Generic callable/constructable Proxy stub used by Technique 2 (`stub-imports`) to swallow
 * React, @sanity/ui, ui5, @sanity/icons, styled-components, @portabletext/editor, etc.
 */
export const PROXY_UI_STUB_CODE = /* js */ `
function createStub(label) {
  function StubFn() {
    return createStub(label + '()')
  }
  StubFn.displayName = label
  return new Proxy(StubFn, {
    get(target, prop) {
      if (prop === '$$typeof') return undefined
      if (prop === '__esModule') return true
      if (prop === 'default') return target
      if (prop === 'prototype') return target.prototype
      if (prop === Symbol.toPrimitive) return () => label
      if (prop === Symbol.iterator) return undefined
      if (prop in target) return target[prop]
      return createStub(label + '.' + String(prop))
    },
    apply(_target, _thisArg, _args) {
      return createStub(label + '()')
    },
    construct(_target, _args) {
      return {}
    },
  })
}

const root = createStub('__UI_STUB__')
export default root
// Common explicit named exports so static ESM import checks pass for UI/React packages
export const Fragment = Symbol.for('react.fragment')
export const StrictMode = root
export const Suspense = root
export const createContext = () => ({ Provider: root, Consumer: root })
export const useState = (init) => [typeof init === 'function' ? init() : init, () => {}]
export const useEffect = () => {}
export const useLayoutEffect = () => {}
export const useCallback = (fn) => fn
export const useMemo = (fn) => fn()
export const useRef = (v) => ({ current: v })
export const useReducer = (r, init) => [init, () => {}]
export const useId = () => 'stub-id'
export const use = () => undefined
export const useEffectEvent = (fn) => fn
export const memo = (c) => c
export const forwardRef = (c) => c
export const lazy = (loader) => loader
export const createElement = () => null
export const cloneElement = () => null
export const isValidElement = () => false
export const Component = class {}
export const PureComponent = class {}

// @sanity/ui / ui5 common named exports
export const Button = root
export const Card = root
export const Box = root
export const Flex = root
export const Grid = root
export const Stack = root
export const Inline = root
export const Text = root
export const Label = root
export const Heading = root
export const TextInput = root
export const TextArea = root
export const Select = root
export const Checkbox = root
export const Switch = root
export const Badge = root
export const Tooltip = root
export const Dialog = root
export const Popover = root
export const Menu = root
export const MenuButton = root
export const MenuItem = root
export const MenuDivider = root
export const Spinner = root
export const ToastProvider = root
export const ThemeProvider = root
export const studioTheme = {}
export const styled = root
export const css = () => ''
export const createGlobalStyle = () => root
export const keyframes = () => ''

// @sanity/icons common exports
export const UserIcon = root
export const VideoIcon = root
export const SyncIcon = root
export const DocumentTextIcon = root
export const SparklesIcon = root
export const EditIcon = root
export const TrashIcon = root
export const AddIcon = root
export const WarningOutlineIcon = root
export const CheckmarkCircleIcon = root
export const ErrorOutlineIcon = root
export const LinkIcon = root
export const ImageIcon = root

// @portabletext/editor common exports
export const defineContainer = (def) => def
export const defineBehavior = (def) => def
export const EditorProvider = root
export const PortableTextEditable = root

// react/jsx-runtime exports
export const jsx = () => null
export const jsxs = () => null
export const jsxDEV = () => null
`

export const CSS_MODULE_STUB_CODE = /* js */ `
const styles = new Proxy(
  {},
  {
    get(_target, prop) {
      if (prop === '__esModule') return true
      if (prop === 'default') return styles
      return 'stub_' + String(prop)
    },
  },
)
export default styles
`

export const EMPTY_CSS_STUB_CODE = /* js */ `export default {}`
