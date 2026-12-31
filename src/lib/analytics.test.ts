import assert from 'node:assert/strict'
import { GA4_ID, GA4_PRIVACY_SNIPPET, isPrivatePath } from './analytics'

const priv = ['/admin', '/admin/orders', '/my-order/abc', '/review/abc', '/orders', '/orders/12', '/account', '/account-billing']
const pub = ['/', '/order-successful', '/products/x', '/checkout', '/reviews', '/track-order', '/blogs/orders', '/administration']
priv.forEach((p) => assert.equal(isPrivatePath(p), true, p))
pub.forEach((p) => assert.equal(isPrivatePath(p), false, p))

// The inline snippet, run against a small stand-in for the browser.
const run = (start: string) => {
  const seen: boolean[] = []
  const key = `ga-disable-${GA4_ID}`
  const win: Record<string, any> = { addEventListener: () => {} }
  const loc = { href: `https://shop.test${start}` }
  const hist = {
    pushState: (_s: unknown, _t: string, url?: string) => {
      seen.push(win[key])
      if (url) loc.href = new URL(url, loc.href).href
    },
    replaceState: () => {},
  }
  new Function('window', 'location', 'history', GA4_PRIVACY_SNIPPET)(win, loc, hist)
  return { key, win, hist, seen }
}
const a = run('/')
assert.equal(a.win[a.key], false)
a.hist.pushState(null, '', '/my-order/secret')
assert.equal(a.seen[0], true) // already off before the address changes
a.hist.pushState(null, '', '/products/x')
assert.equal(a.seen[1], false)
assert.equal(run('/admin/orders').win[a.key], true)
console.log('analytics: ok')
