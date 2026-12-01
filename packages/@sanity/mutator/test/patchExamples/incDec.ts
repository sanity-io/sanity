import {type PatchExample} from './types'

const examples: PatchExample[] = [
  {
    name: 'Inc and dec',
    before: {
      a: [0, 1, 2, 3, 4],
      b: 4,
      c: 5,
    },
    patch: {
      id: 'a',
      inc: {
        'a[2]': 1,
        'b': 2,
      },
      dec: {
        c: 1,
      },
    },
    after: {
      a: [0, 1, 3, 3, 4],
      b: 6,
      c: 4,
    },
  },
  {
    name: 'Recursive inc matches each field below the prefix once',
    before: {
      x: {y: [{v: 1}, {v: 2}]},
    },
    patch: {
      id: 'a',
      inc: {'x.y[0]..v': 10},
    },
    after: {
      x: {y: [{v: 11}, {v: 2}]},
    },
  },
]

export default examples
