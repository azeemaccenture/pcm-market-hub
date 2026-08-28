import type { Metadata } from 'next'
import UnlockForm from './UnlockForm'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function UnlockPage() {
  return <UnlockForm />
}
