/**
 * Private form internals of `sanity`: the form builder, its inputs and members, the form
 * callbacks and the patch helpers that feed a form.
 *
 * The form components are among the largest parts of the package, so a studio must not load this
 * subpath before the user has signed in. Import it only from code that is loaded lazily itself: a
 * `lazy()` tool, input or document component, or a dynamic `import()` with destructured names.
 *
 * Every export can change or disappear in any release, including patch releases, without notice,
 * without a deprecation period and without being mentioned in the changelog. The contract of
 * `sanity/_dangerously_use_private_internals_that_do_not_follow_semver` applies here too.
 */

export {FormInput} from '../../core/form/components/FormInput'
export {MemberFieldError} from '../../core/form/members/object/MemberFieldError'
export {ObjectInputMember} from '../../core/form/members/object/ObjectInputMember'
export {createPatchChannel} from '../../core/form/patch/PatchChannel'
export {
  type FormCallbacksValue,
  FormCallbacksProvider,
  useFormCallbacks,
} from '../../core/form/studio/contexts/FormCallbacks'
export {FormBuilder} from '../../core/form/studio/FormBuilder'
export {fromMutationPatches} from '../../core/form/utils/mutationPatch'
