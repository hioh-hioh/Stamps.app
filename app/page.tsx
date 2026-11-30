import type { Metadata } from 'next'
import StampApp from './components/StampApp'

// CANONICAL_V1
export const metadata: Metadata = { alternates: { canonical: '/' } }

export default function Home() {
  return <StampApp />
}