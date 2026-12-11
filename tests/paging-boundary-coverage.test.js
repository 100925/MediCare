import test from 'node:test';
import assert from 'node:assert/strict';
import { pageWindow } from '../src/reports/tools/paging.js';

test('Verify pagination after filters shrink the result set', () => {
  assert.deepEqual(pageWindow(0, 9, 10), {
    page: 1,
    pages: 1,
    offset: 0,
    first: 0,
    last: 0,
  });
  assert.deepEqual(pageWindow(21, 9, 10), {
    page: 3,
    pages: 3,
    offset: 20,
    first: 21,
    last: 21,
  });
  assert.equal(pageWindow(20, 2, 10).pages, 2);
});
