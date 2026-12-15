/**
 * Standalone SSR visibility check for /gluten-free-cupcakes and the giant cupcakes grid.
 * No Mongo, Clerk or JWT needed: it server-renders the client components with fake props.
 *
 * Run: pnpm exec tsx scripts/verify-gf-ssr-visibility.mts [--strict-giant]
 *
 * Kept separate from scripts/verify-ssr-visibility.mts (added by PR #144) so the two
 * PRs merge without an add/add conflict. Once #144 has landed, run with --strict-giant.
 */
import { AppRouterContext } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import React from 'react'
import { renderToString } from 'react-dom/server'
import GlutenFreeCupcakesClientModule from '../src/app/(shop)/(other-pages)/gluten-free-cupcakes/GlutenFreeCupcakesClient'
import { AsideProvider } from '../src/components/aside/aside'
import * as shared from '../src/components/HomePage/_shared'

const strictGiant = process.argv.includes('--strict-giant')
const interop = <T,>(m: any): T => (m && m.default ? m.default : m) as T

function assert(cond: unknown, msg: string) {
  if (!cond) throw new Error(msg)
}

/** Inline style attributes that set opacity to 0 (any spacing or trailing declarations). */
function hiddenInline(html: string): string[] {
  const out: string[] = []
  for (const m of html.matchAll(/style="([^"]*)"/g)) {
    if (/(^|;)\s*opacity:\s*0(\.0+)?\s*(;|$)/.test(m[1])) out.push(m[1])
    if (/(^|;)\s*visibility:\s*hidden\s*(;|$)/.test(m[1])) out.push(m[1])
  }
  return out
}

const fakeProducts = [
  'gluten-free-red-velvet-3-cupcakes',
  'vegan-chocolate-vanilla-3-cupcakes',
].map((handle, i) => ({
  _id: `fake-${i}`,
  handle,
  title: `Fake ${handle}`,
  images: [{ src: '/images/gluten-free-cupcakes-1.webp', altText: 'fake' }],
  variants: [{ id: `v${i}`, name: 'Default', price: 15, option1Value: 'Default', inventoryQty: 10 }],
  reviews: [],
  productCategory: 'cupcakes',
  tags: [],
  minOrderQty: 3,
}))

const stubRouter: any = {
  back() {},
  forward() {},
  refresh() {},
  push() {},
  replace() {},
  prefetch() {},
}
const withAside = (el: React.ReactElement) =>
  React.createElement(
    AppRouterContext.Provider,
    { value: stubRouter },
    React.createElement(AsideProvider, null, el)
  )

// 1. /gluten-free-cupcakes content owned by GlutenFreeCupcakesClient.tsx: hero H1 block and
// the 4 flavour cards. products=[] uses the file's own static product fallback, so no shared
// card component is involved. This must always pass.
const GF = interop<React.ComponentType<{ products: any[] }>>(GlutenFreeCupcakesClientModule)
const gfHtml = renderToString(withAside(React.createElement(GF, { products: [] })))
const gfHidden = hiddenInline(gfHtml)
assert((gfHtml.match(/<h1[\s>]/g) || []).length === 1, 'gluten-free: expected exactly one H1 in SSR')
assert(gfHtml.includes('Gluten-free cupcakes in Melbourne'), 'gluten-free: H1 text missing in SSR')
assert(
  gfHidden.length === 0,
  `gluten-free: ${gfHidden.length} inline opacity:0 or visibility:hidden node(s) in SSR: ${gfHidden.join(' | ')}`
)
console.log(`gluten-free-cupcakes SSR (hero + flavour cards): OK (${gfHtml.length} bytes, 0 hidden inline styles, 1 H1)`)

// 2. CakeProductCard from HomePage/_shared.tsx. It is used by the 2 GF showcase cards and by every
// card on /collections/giant-cupcakes (9 live). It is fixed by PR #144, not by this patch, so by
// default this only reports (and must not fail the script on a missing provider or other render
// error). After #144 lands, run with --strict-giant to enforce a clean render and 0 hidden styles.
const Card = (shared as any).CakeProductCard as React.ComponentType<any>
assert(typeof Card === 'function', 'CakeProductCard export not found')

type GiantResult =
  | { ok: true; cardHidden: number; gfHidden: number }
  | { ok: false; reason: string }

function inspectGiant(): GiantResult {
  try {
    const cardHtml = renderToString(
      withAside(React.createElement(Card, { product: fakeProducts[0], index: 0 }))
    )
    const gfWithProductsHtml = renderToString(
      withAside(React.createElement(GF, { products: fakeProducts }))
    )
    return {
      ok: true,
      cardHidden: hiddenInline(cardHtml).length,
      gfHidden: hiddenInline(gfWithProductsHtml).length,
    }
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err)
    return { ok: false, reason }
  }
}

const giant = inspectGiant()
if (!giant.ok) {
  const msg =
    `CakeProductCard SSR: PENDING (could not render: ${giant.reason}). ` +
    'Expected until PR #144 lands and the card is rendered with its providers. ' +
    'Re-run with --strict-giant afterwards.'
  if (strictGiant) {
    throw new Error(msg)
  }
  console.log(msg)
} else if (giant.cardHidden === 0 && giant.gfHidden === 0) {
  console.log('CakeProductCard SSR (giant grid card, GF showcase cards): OK, 0 hidden inline styles')
} else if (strictGiant) {
  throw new Error(
    `CakeProductCard still ships hidden inline styles (card: ${giant.cardHidden}, GF page with 2 products: ${giant.gfHidden})`
  )
} else {
  console.log(
    `CakeProductCard SSR: NOT FIXED on this base (card: ${giant.cardHidden} hidden inline style, ` +
      `GF page with 2 products: ${giant.gfHidden}). Expected until PR #144 lands. ` +
      'Re-run with --strict-giant afterwards.'
  )
}
