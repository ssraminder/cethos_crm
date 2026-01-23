import { Metadata } from 'next'
import Link from 'next/link'
import { LandingQuoteForm } from '@/components/landing/LandingQuoteForm'

export const metadata: Metadata = {
  title: 'Life Sciences Translation Services | Cethos',
  description:
    'Expert translation services for pharmaceutical, biotech, and medical device companies. Regulatory, clinical, and scientific document translation.',
}

const services = [
  {
    title: 'Cognitive Debriefing',
    description:
      'ISPOR-compliant patient interviews to validate translated clinical outcome assessments across 150+ languages.',
    href: '/services/life-sciences/cognitive-debriefing',
    features: ['5-8 participants per language', 'Video/phone/in-person', 'Specialized populations'],
  },
  {
    title: 'Clinician Review',
    description:
      'Expert medical review by board-certified physicians and healthcare professionals to ensure clinical accuracy.',
    href: '/services/life-sciences/clinician-review',
    features: ['300+ medical professionals', '25+ therapeutic areas', '48-hour turnaround'],
  },
  {
    title: 'Linguistic Validation',
    description:
      'Full linguistic validation services following ISPOR guidelines for PRO, ClinRO, and ObsRO instruments.',
    href: '/services/life-sciences/linguistic-validation',
    features: ['Forward/back translation', 'Reconciliation', 'Proofreading'],
  },
  {
    title: 'Regulatory Translation',
    description:
      'Translation of regulatory documents including IND/NDA submissions, clinical study reports, and labeling.',
    href: '/services/life-sciences/regulatory',
    features: ['FDA/EMA compliant', 'CTD format', 'eCTD ready'],
  },
]

export default function LifeSciencesPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-br from-navy-900 to-navy-800 text-white py-20">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-bold">Life Sciences Translation</h1>
          <p className="text-xl mt-4 text-gray-300 max-w-2xl">
            Expert linguistic services for pharmaceutical, biotech, and medical device companies.
            Regulatory-compliant translations in 150+ languages.
          </p>
          <div className="flex gap-4 mt-8">
            <a
              href="#quote"
              className="bg-teal-600 hover:bg-teal-700 px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              Get a Quote
            </a>
            <a
              href="#services"
              className="border border-white/30 hover:bg-white/10 px-6 py-3 rounded-lg transition-colors"
            >
              Our Services
            </a>
          </div>
          <div className="flex flex-wrap gap-8 mt-12 text-sm text-gray-400">
            <span>150+ Languages</span>
            <span>ISO 17100 Certified</span>
            <span>FDA/EMA Compliant</span>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section id="services" className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center">Our Life Sciences Services</h2>
          <p className="text-gray-600 text-center mt-4 max-w-2xl mx-auto">
            Comprehensive linguistic services tailored for the life sciences industry.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
            {services.map((service) => (
              <Link
                key={service.title}
                href={service.href}
                className="bg-white p-8 rounded-xl border hover:shadow-lg hover:border-teal-200 transition-all group"
              >
                <h3 className="font-bold text-xl group-hover:text-teal-600 transition-colors">
                  {service.title}
                </h3>
                <p className="text-gray-600 mt-3">{service.description}</p>
                <ul className="mt-4 space-y-2">
                  {service.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-sm text-gray-500">
                      <span className="text-teal-600">&#10003;</span>
                      {feature}
                    </li>
                  ))}
                </ul>
                <span className="inline-block mt-6 text-teal-600 font-medium">
                  Learn more &rarr;
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Quote Form */}
      <section id="quote" className="py-16 bg-gray-50">
        <div className="container mx-auto px-4 max-w-3xl">
          <h2 className="text-3xl font-bold text-center">Request a Quote</h2>
          <p className="text-gray-600 text-center mt-2">Get a customized quote within 24 hours.</p>
          <div className="mt-8 bg-white p-8 rounded-xl shadow-lg">
            <LandingQuoteForm formLocation="life-sciences-page" />
          </div>
        </div>
      </section>
    </>
  )
}
