import assert from 'node:assert/strict'
import { test } from 'node:test'
import { NAV, homeFor, navFor } from './nav'
import { ROLES } from './roles'

const hrefs = (role: Parameters<typeof navFor>[0]) =>
  navFor(role).map((item) => item.href)

test('меню: у сотрудников разделы экранов, настройки только у admin', () => {
  const main = ['/overview', '/screens', '/content', '/analytics']
  assert.deepEqual(hrefs('admin'), [...main, '/staff'])
  assert.deepEqual(hrefs('manager'), main)
  assert.deepEqual(hrefs('viewer'), main)
  assert.deepEqual(hrefs('advertiser'), ['/calendar', '/orders'])
  assert.deepEqual(hrefs(undefined), [])
})

test('стартовый раздел открыт своей роли, иначе редирект зациклится', () => {
  for (const role of ROLES) {
    const item = NAV.find((n) => n.href === homeFor(role))
    assert.ok(item?.roles.includes(role), role)
  }
  assert.equal(homeFor('admin'), '/overview')
  assert.equal(homeFor('advertiser'), '/calendar')
  assert.equal(homeFor(undefined), '/')
})

test('в меню нет разделов, закрытых для роли', () => {
  for (const role of ROLES) {
    assert.ok(navFor(role).every((item) => item.roles.includes(role)))
  }
})
