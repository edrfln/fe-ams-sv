import { expect, test } from 'vitest'
import { validate } from './validation'

const valid = { title: 't'.repeat(20), content: 'c'.repeat(200), category: 'abc' }

test.each([
  ['shortest valid values', {}, {}],
  ['longest valid values', { title: 't'.repeat(200), content: 'c'.repeat(16000), category: 'c'.repeat(100) }, {}],
  ['short title', { title: 't'.repeat(19) }, { title: 'Please enter at least 20 characters' }],
  ['long title', { title: 't'.repeat(201) }, { title: 'Please enter no more than 200 characters' }],
  ['short content', { content: 'c'.repeat(199) }, { content: 'Please enter at least 200 characters' }],
  ['long content', { content: 'c'.repeat(16001) }, { content: 'Please enter no more than 16000 characters' }],
  ['short category', { category: 'ab' }, { category: 'Please enter at least 3 characters' }],
  ['only spaces', { title: ' '.repeat(30) }, { title: 'This field is required' }],
  ['spaces at the ends', { category: ' ab ' }, { category: 'Please enter at least 3 characters' }],
  ['emoji count once', { title: '😀'.repeat(19) }, { title: 'Please enter at least 20 characters' }],
])('%s', (_, change, expected) => {
  expect(validate({ ...valid, ...change })).toEqual(expected)
})
