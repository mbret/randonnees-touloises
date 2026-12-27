import { describe, expect, it } from 'vitest'

import { eventIdFrom, eventPath } from '@/utilities/eventPath'
import { hasRichText } from '@/utilities/hasRichText'

describe('the address of an event', () => {
  it.each([
    ['Galette des Rois', '/events/42-galette-des-rois'],
    ['  Fête de l’été : cœur & santé !', '/events/42-fete-de-l-ete-coeur-sante'],
    ['***', '/events/42'],
    [undefined, '/events/42'],
  ])('names %s', (name, path) => {
    expect(eventPath({ id: 42, name })).toBe(path)
  })

  it.each([
    ['42-galette-des-rois', 42],
    ['42', 42],
    ['42galette', null],
    ['galette-des-rois', null],
    ['99999999999999999999-galette', null],
  ])('finds the event of %s', (slug, id) => {
    expect(eventIdFrom(slug)).toBe(id)
  })
})

describe('whether the content was filled', () => {
  const content = (...children: object[]) => ({ root: { type: 'root', children } })

  it.each([
    ['nothing', null, false],
    ['an editor filled and then cleared', content({ type: 'paragraph', children: [] }), false],
    ['spaces', content({ type: 'paragraph', children: [{ type: 'text', text: '  ' }] }), false],
    ['text', content({ type: 'paragraph', children: [{ type: 'text', text: 'Bonjour' }] }), true],
    ['a picture alone', content({ type: 'upload', relationTo: 'media', value: 1 }), true],
    ['a block alone', content({ type: 'block', fields: { blockType: 'mediaBlock' } }), true],
  ])('reads %s', (_, value, filled) => {
    expect(hasRichText(value)).toBe(filled)
  })
})
