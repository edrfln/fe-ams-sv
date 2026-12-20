import { expect, test } from 'vitest'
import { pageItems } from './pageItems'

test.each([
  [1, 1, [1]],
  [4, 7, [1, 2, 3, 4, 5, 6, 7]],
  [1, 8, [1, 2, 3, 4, 5, 'gap-end', 8]],
  [4, 8, [1, 2, 3, 4, 5, 'gap-end', 8]],
  [5, 8, [1, 'gap-start', 4, 5, 6, 7, 8]],
  [5, 9, [1, 'gap-start', 4, 5, 6, 'gap-end', 9]],
  [20, 20, [1, 'gap-start', 16, 17, 18, 19, 20]],
])('page %i of %i', (page, pages, expected) => {
  expect(pageItems(page, pages)).toEqual(expected)
})
