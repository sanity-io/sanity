import {describe, expect, it} from 'vitest'

import {InitialValueTemplateItemBuilder} from '../InitialValueTemplateItem'
import {type StructureContext} from '../types'

const template = {
  id: 'my-template',
  title: 'My template',
  schemaType: 'myType',
  parameters: [{name: 'variant', type: 'string'}],
}

function context(): StructureContext {
  return {templates: [template]} as unknown as StructureContext
}

describe('InitialValueTemplateItemBuilder', () => {
  describe('serialize()', () => {
    it('keeps the template id when the item has its own id', () => {
      const item = new InitialValueTemplateItemBuilder(context(), {
        id: 'my-template-a',
        templateId: 'my-template',
        parameters: {variant: 'a'},
      }).serialize()

      expect(item.id).toBe('my-template-a')
      expect(item.templateId).toBe('my-template')
      expect(item.schemaType).toBe('myType')
      expect(item.parameters).toEqual({variant: 'a'})
    })

    it('lets several items point at one template', () => {
      const items = ['a', 'b'].map((variant) =>
        new InitialValueTemplateItemBuilder(context(), {
          id: `my-template-${variant}`,
          templateId: 'my-template',
          parameters: {variant},
          title: `Variant ${variant}`,
        }).serialize(),
      )

      expect(items.map((item) => item.id)).toEqual(['my-template-a', 'my-template-b'])
      expect(items.every((item) => item.templateId === 'my-template')).toBe(true)
      expect(new Set(items.map((item) => item.id)).size).toBe(2)
    })

    it('falls back to the template for the type and the copy it does not set itself', () => {
      const item = new InitialValueTemplateItemBuilder(context(), {
        id: 'my-template',
        templateId: 'my-template',
      }).serialize()

      expect(item.schemaType).toBe('myType')
      expect(item.title).toBe('My template')
      expect(item.type).toBe('initialValueTemplateItem')
    })

    it('prefers the item copy over the template copy', () => {
      const item = new InitialValueTemplateItemBuilder(context(), {
        id: 'my-template-a',
        templateId: 'my-template',
        title: 'Variant a',
      }).serialize()

      expect(item.title).toBe('Variant a')
    })

    it('throws when the template does not exist', () => {
      const builder = new InitialValueTemplateItemBuilder(context(), {
        id: 'my-template-a',
        templateId: 'missing',
      })

      expect(() => builder.serialize()).toThrow(/template id/)
    })
  })

  describe('templateId()', () => {
    it('defaults the item id to the template id', () => {
      const item = new InitialValueTemplateItemBuilder(context())
        .templateId('my-template')
        .serialize()

      expect(item.id).toBe('my-template')
      expect(item.templateId).toBe('my-template')
    })

    it('keeps an id that was set first', () => {
      const item = new InitialValueTemplateItemBuilder(context())
        .id('my-template-a')
        .templateId('my-template')
        .serialize()

      expect(item.id).toBe('my-template-a')
      expect(item.templateId).toBe('my-template')
    })
  })
})
