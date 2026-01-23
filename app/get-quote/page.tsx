import { Metadata } from 'next'
import { GetQuotePageContent } from './GetQuotePageContent'

export const metadata: Metadata = {
  title: 'Get a Quote | Cethos',
  description:
    'Request a free quote for professional translation, localization, and linguistic validation services. Get a response within 24 hours.',
}

export default function GetQuotePage() {
  return <GetQuotePageContent />
}
