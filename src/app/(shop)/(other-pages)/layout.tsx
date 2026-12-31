import HolidayClosureNotice from '@/components/HomePage/HolidayClosureNotice'
import { ApplicationLayout } from '../application-layout'

/** Revalidate hourly so the holiday closure line goes away without a redeploy. */
export const revalidate = 3600

export default function Layout({ children, params }: { children: React.ReactNode; params: any }) {
  return (
    <ApplicationLayout>
      <HolidayClosureNotice />
      {children}
    </ApplicationLayout>
  )
}
