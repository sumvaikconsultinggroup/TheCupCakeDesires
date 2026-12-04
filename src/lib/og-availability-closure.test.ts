/**
 * Kitchen closure Open Graph product:availability.
 * While today (Melbourne) is inside the closure window (order-closure.ts),
 * generate-metadata.ts must emit the existing out-of-stock value
 * ('out of stock'), and flip back on its own afterwards.
 *
 *   npx tsx src/lib/og-availability-closure.test.ts
 *
 * No package.json script: keeps this patch independent of the N-7 script line.
 */
import assert from 'node:assert/strict'
import { buildProductMetadata } from '../app/(shop)/products/[handle]/generate-metadata'

const RealDate = Date

/** Freeze `new Date()` (no args) at a fixed instant. Date.now() follows too. */
function withClock<T>(iso: string, fn: () => Promise<T>): Promise<T> {
  const fixed = new RealDate(iso).getTime()
  class FrozenDate extends RealDate {
    constructor(...args: unknown[]) {
      if (args.length === 0) {
        super(fixed)
      } else {
        // @ts-expect-error forward the original constructor arguments
        super(...args)
      }
    }
    static now() {
      return fixed
    }
  }
  globalThis.Date = FrozenDate as unknown as DateConstructor
  return fn().finally(() => {
    globalThis.Date = RealDate
  })
}

const product = {
  handle: 'standard-cupcake-box-3',
  title: 'Standard Cupcake Box',
  productCategory: 'Cupcake Boxes',
  tags: ['cupcakes'],
  bodyHtml: '<p>Hand-frosted standard cupcakes baked to order for Melbourne delivery on weekdays.</p>',
  variants: [{ price: 5, inventoryQty: 50 }],
  images: [{ src: 'https://example.com/cupcake.jpg', altText: 'Standard cupcake' }],
  seo: { description: 'Hand-frosted standard cupcakes baked to order in Narre Warren.', robots: { index: true, follow: true } },
}

const IN = 'in stock'
const OUT = 'out of stock'

async function ogAvailability(iso: string): Promise<string | undefined> {
  return withClock(iso, async () => {
    const meta = await buildProductMetadata(product.handle, async () => product)
    const other = meta.other as Record<string, string> | undefined
    return other?.['product:availability']
  })
}

const cases: Array<{ label: string; iso: string; inStock: boolean }> = [
  { label: '15 Dec 2026 23:59 AEDT', iso: '2026-12-15T23:59:00+11:00', inStock: true },
  { label: '16 Dec 2026 00:01 AEDT', iso: '2026-12-16T00:01:00+11:00', inStock: false },
  { label: '25 Dec 2026 12:00 AEDT', iso: '2026-12-25T12:00:00+11:00', inStock: false },
  { label: '10 Jan 2027 23:59 AEDT', iso: '2027-01-10T23:59:00+11:00', inStock: false },
  { label: '11 Jan 2027 00:01 AEDT', iso: '2027-01-11T00:01:00+11:00', inStock: true },
]

async function main() {
  for (const c of cases) {
    const value = await ogAvailability(c.iso)
    assert.equal(value, c.inStock ? IN : OUT, `og ${c.label}`)
    console.log(`ok ${c.label}: ${value}`)
  }

  // Zero inventory stays out of stock outside the break (existing behaviour kept).
  const soldOut = { ...product, variants: [{ ...product.variants[0], inventoryQty: 0 }] }
  await withClock('2026-12-04T10:00:00+11:00', async () => {
    const meta = await buildProductMetadata(soldOut.handle, async () => soldOut)
    const other = meta.other as Record<string, string> | undefined
    assert.equal(other?.['product:availability'], OUT)
  })

  // UTC instant vs Melbourne date: 15 Dec 14:00 UTC is already 16 Dec 01:00 AEDT.
  assert.equal(await ogAvailability('2026-12-15T14:00:00Z'), OUT)
  assert.equal(await ogAvailability('2026-12-15T12:59:00Z'), IN)

  console.log('og availability closure checks passed')
}

main().catch((error) => {
  console.error(error instanceof Error ? error.stack || error.message : error)
  process.exit(1)
})
