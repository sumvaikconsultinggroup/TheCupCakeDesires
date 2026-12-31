import { isKitchenClosedDate, melbourneDateISO } from '@/lib/order-closure'

/**
 * Holiday break notice, shown under the header on shop pages. Checkout refuses every
 * order while today (Melbourne) is a closed date, so the notice uses the same check and
 * goes away by itself the day after. Every page that shows it must revalidate.
 */
export default function HolidayClosureNotice() {
  if (!isKitchenClosedDate(melbourneDateISO())) return null

  return (
    <section aria-label="Holiday closure" className="border-b border-line bg-cream">
      <p className="mx-auto max-w-[1320px] px-6 py-4 text-center text-[15px] leading-relaxed text-cocoa md:px-10">
        <strong>We are closed for the holidays until 10 January 2027.</strong> You can order again
        from Monday 11 January, for weekday delivery across Melbourne Metro.
      </p>
    </section>
  )
}
