import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pageNumbers, paginate } from './paginate'

const rows = (n: number) => Array.from({ length: n }, (_, i) => i + 1)

test('страницы: границы — пусто, одна строка, ровно страница и на одну больше', () => {
  assert.deepEqual(paginate([], 1, 10), { rows: [], page: 1, pages: 1 })
  assert.deepEqual(paginate(rows(1), 1, 10), { rows: [1], page: 1, pages: 1 })
  assert.equal(paginate(rows(10), 1, 10).pages, 1)
  assert.deepEqual(paginate(rows(11), 2, 10), { rows: [11], page: 2, pages: 2 })
})

test('страницы: строк стало меньше — последняя из оставшихся, а не пустая', () => {
  assert.deepEqual(paginate(rows(3), 5, 2), { rows: [3], page: 2, pages: 2 })
  assert.equal(paginate(rows(3), 0, 2).page, 1)
})

test('номера страниц: все до семи, дальше края и соседи', () => {
  assert.deepEqual(pageNumbers(1, 1), [1])
  assert.deepEqual(pageNumbers(4, 7), [1, 2, 3, 4, 5, 6, 7])
  assert.deepEqual(pageNumbers(1, 9), [1, 2, null, 9])
  assert.deepEqual(pageNumbers(5, 9), [1, null, 4, 5, 6, null, 9])
  // Пропуск в одну страницу — это сама страница, а не многоточие.
  assert.deepEqual(pageNumbers(4, 9), [1, 2, 3, 4, 5, null, 9])
})
