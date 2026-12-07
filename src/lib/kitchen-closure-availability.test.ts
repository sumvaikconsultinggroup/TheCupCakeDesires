/**
 * Kitchen closure availability: Product Offer JSON-LD and the Merchant feed must
 * report out of stock while today (Melbourne) is inside the closure window
 * (order-closure.ts), and flip back on their own afterwards.
 *
 *   pnpm test:kitchen-closure-oos
 */
import assert from 'node:assert/strict'
import { productsToMerchantItems } from './merchant-catalog'
import { generateProductSchema } from './seo'

const RealDate = Date

/** Freeze `new Date()` (no args) at a fixed instant. Date.now() follows too. */
function withClock<T>(iso: string, fn: () => T): T {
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
  try {
    return fn()
  } finally {
    globalThis.Date = RealDate
  }
}

const product = {
  handle: 'standard-cupcake-box-of-3',
  title: 'Standard Cupcake Box of 3',
  bodyHtml: '<p>Hand frosted cupcakes.</p>',
  description: 'Hand frosted cupcakes.',
  productCategory: 'Cupcake Boxes',
  minOrderQty: 3,
  images: [{ src: 'https://thecupcakedesire.com.au/images/test.jpg' }],
  variants: [{ option1Value: 'Default', sku: 'CCD-STD-3-RV', price: 5, inventoryQty: 10, image: 'https://thecupcakedesire.com.au/images/test.jpg' }],
}

const IN = 'https://schema.org/InStock'
const OUT = 'https://schema.org/OutOfStock'

function schemaAvailability(iso: string): string {
  return withClock(iso, () => {
    const schema = generateProductSchema(product) as { offers?: { availability?: string } }
    return String(schema.offers?.availability)
  })
}

function feedAvailability(iso: string): string[] {
  return withClock(iso, () => productsToMerchantItems([product]).map((item) => item.availability))
}

// Melbourne is UTC+11 (AEDT) in this window.
const cases: Array<{ label: string; iso: string; inStock: boolean }> = [
  { label: '15 Dec 2026 12:00 AEDT', iso: '2026-12-15T12:00:00+11:00', inStock: true },
  { label: '15 Dec 2026 23:59 AEDT', iso: '2026-12-15T23:59:00+11:00', inStock: true },
  { label: '16 Dec 2026 00:01 AEDT', iso: '2026-12-16T00:01:00+11:00', inStock: false },
  { label: '16 Dec 2026 12:00 AEDT', iso: '2026-12-16T12:00:00+11:00', inStock: false },
  { label: '25 Dec 2026 12:00 AEDT', iso: '2026-12-25T12:00:00+11:00', inStock: false },
  { label: '10 Jan 2027 23:59 AEDT', iso: '2027-01-10T23:59:00+11:00', inStock: false },
  { label: '11 Jan 2027 00:01 AEDT', iso: '2027-01-11T00:01:00+11:00', inStock: true },
  { label: '11 Jan 2027 12:00 AEDT', iso: '2027-01-11T12:00:00+11:00', inStock: true },
  { label: '4 Dec 2026 (today, before break)', iso: '2026-12-04T10:00:00+11:00', inStock: true },
]

for (const c of cases) {
  assert.equal(schemaAvailability(c.iso), c.inStock ? IN : OUT, `schema ${c.label}`)
  const feed = feedAvailability(c.iso)
  assert.deepEqual(feed, [c.inStock ? 'in_stock' : 'out_of_stock'], `feed ${c.label}`)
  console.log(`ok ${c.label}: ${c.inStock ? 'in stock' : 'out of stock'} (schema + feed)`)
}

// Zero inventory stays out of stock outside the break (existing behaviour kept).
const soldOut = { ...product, variants: [{ ...product.variants[0], inventoryQty: 0 }] }
withClock('2026-12-04T10:00:00+11:00', () => {
  const schema = generateProductSchema(soldOut) as { offers?: { availability?: string } }
  assert.equal(schema.offers?.availability, OUT)
  assert.deepEqual(productsToMerchantItems([soldOut]).map((i) => i.availability), ['out_of_stock'])
})

// UTC instant vs Melbourne date: 15 Dec 14:00 UTC is already 16 Dec 01:00 AEDT.
assert.equal(schemaAvailability('2026-12-15T14:00:00Z'), OUT)
assert.equal(schemaAvailability('2026-12-15T12:59:00Z'), IN)

console.log('kitchen closure availability checks passed')
