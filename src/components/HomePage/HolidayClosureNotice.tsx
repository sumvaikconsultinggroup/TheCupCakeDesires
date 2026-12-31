import { isKitchenClosedDate, melbourneDateISO } from '@/lib/order-closure'

/**
 * Home page notice for the holiday break. Checkout refuses every order while today
 * (Melbourne) is a closed date, so the notice uses the same check and goes away by
 * itself the day after. The home page revalidates every 5 minutes.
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
