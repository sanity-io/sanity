import {of} from 'rxjs'
import {describe, expect, it} from 'vitest'
import {type ActorRefFromLogic, createActor, fromObservable, fromPromise, setup} from 'xstate'

import {type VariantStoreState} from '../../../variants/store/reducer'
import {variantCreationMachine} from '../variantCreationMachine'

/** Spawns the machine under a parent, as the inventory does, and counts the answered requests. */
function start(
  input: {enabled?: boolean} = {},
  logic: typeof variantCreationMachine = variantCreationMachine,
) {
  const parent = setup({
    types: {} as {
      context: {child: ActorRefFromLogic<typeof variantCreationMachine>}
      events: {type: 'variantCreation.activated'} | {type: 'variantCreation.deactivated'}
    },
  }).createMachine({
    context: ({spawn}) => ({child: spawn(logic, {input})}),
  })
  const actor = createActor(parent).start()
  const child = actor.getSnapshot().context.child
  let answered = 0
  child.on('createVariant.requestAnswered', () => {
    answered += 1
  })
  return {child, answered: () => answered}
}

describe('variantCreationMachine requests', () => {
  it('opens for a requested variant and answers once when the form is cancelled', () => {
    const {child, answered} = start()
    child.send({type: 'createVariant.request', variantId: 'v1'})
    expect(child.getSnapshot().matches('active')).toBe(true)
    expect(child.getSnapshot().context.selectedVariantId).toBe('v1')
    expect(answered()).toBe(0)

    child.send({type: 'createVariant.cancel'})
    expect(answered()).toBe(1)
  })

  it('opens with no variant picked for a request without one, and answers when it closes', () => {
    const {child, answered} = start()
    child.send({type: 'createVariant.request', variantId: ''})
    expect(child.getSnapshot().matches('active')).toBe(true)
    expect(child.getSnapshot().context.selectedVariantId).toBeUndefined()
    expect(child.getSnapshot().can({type: 'createVariant.confirm'})).toBe(false)

    child.send({type: 'createVariant.cancel'})
    expect(answered()).toBe(1)
  })

  it('answers a request that arrives while the form is already open, when it closes', () => {
    const {child, answered} = start()
    child.send({type: 'createVariant.request'})
    child.send({type: 'createVariant.request', variantId: 'v1'})
    expect(child.getSnapshot().context.selectedVariantId).toBe('v1')
    expect(answered()).toBe(0)

    child.send({type: 'createVariant.cancel'})
    expect(answered()).toBe(1)
  })

  it('answers nothing when the form was opened without a request', () => {
    const {child, answered} = start()
    child.send({type: 'createVariant.request'})
    child.send({type: 'createVariant.cancel'})
    expect(answered()).toBe(0)

    // The next opening starts unrequested again
    child.send({type: 'createVariant.request', variantId: 'v1'})
    child.send({type: 'createVariant.cancel'})
    child.send({type: 'createVariant.request'})
    child.send({type: 'createVariant.cancel'})
    expect(answered()).toBe(1)
  })

  it('answers straight away when variants cannot be created, and stays closed', () => {
    const {child, answered} = start({enabled: false})
    child.send({type: 'createVariant.request', variantId: 'v1'})
    expect(child.getSnapshot().matches('idle')).toBe(true)
    expect(answered()).toBe(1)
  })

  it('reports that the header cannot open the form again while it is open', () => {
    const {child} = start()
    child.send({type: 'createVariant.request'})
    expect(child.getSnapshot().can({type: 'createVariant.request'})).toBe(false)
  })

  it('still reports that the header cannot open the form when variants cannot be created', () => {
    const {child} = start({enabled: false})
    expect(child.getSnapshot().can({type: 'createVariant.request'})).toBe(false)
  })

  it('answers a request that arrives while the variant is being created, when the form closes', async () => {
    let finishCreating = () => {}
    const logic = variantCreationMachine.provide({
      actors: {
        variants: fromObservable(() =>
          of({variants: new Map([['v1', {_id: 'v1'}]])} as unknown as VariantStoreState),
        ),
        createVariant: fromPromise(
          () =>
            new Promise<void>((resolve) => {
              finishCreating = resolve
            }),
        ),
      },
    })
    const {child, answered} = start({}, logic)
    child.send({type: 'createVariant.request'})
    child.send({type: 'createVariant.selectVariant', variantId: 'v1'})
    child.send({type: 'createVariant.selectBundle', bundle: {type: 'drafts'}})
    child.send({type: 'createVariant.confirm'})
    expect(child.getSnapshot().matches({active: 'creating'})).toBe(true)

    // The selection is fixed while creating, so the request does not change the variant
    child.send({type: 'createVariant.request', variantId: 'v2'})
    expect(child.getSnapshot().context.selectedVariantId).toBe('v1')
    expect(answered()).toBe(0)

    finishCreating()
    await expect.poll(() => child.getSnapshot().matches('idle')).toBe(true)
    expect(answered()).toBe(1)
  })
})
