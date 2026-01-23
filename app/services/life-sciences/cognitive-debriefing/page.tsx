import { Metadata } from 'next'
import { CognitiveDebriefingForm } from '@/components/forms/CognitiveDebriefingForm'

export const metadata: Metadata = {
  title: 'Cognitive Debriefing Services | Cethos',
  description:
    'ISPOR-compliant cognitive debriefing with 1,000+ trained moderators in 150+ languages. Specialized in PRO, ClinRO, and ObsRO instruments.',
  keywords: [
    'cognitive debriefing',
    'linguistic validation',
    'PRO instruments',
    'patient interviews',
    'ISPOR',
  ],
}

export default function CognitiveDebriefingPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-br from-navy-900 to-navy-800 text-white py-20">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-bold">Cognitive Debriefing Services</h1>
          <p className="text-xl mt-4 text-gray-300 max-w-2xl">
            ISPOR-compliant patient interviews to validate translated clinical outcome assessments
            across 150+ languages.
          </p>
          <div className="flex gap-4 mt-8">
            <a
              href="#quote"
              className="bg-teal-600 hover:bg-teal-700 px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              Get a Quote
            </a>
            <a
              href="#process"
              className="border border-white/30 hover:bg-white/10 px-6 py-3 rounded-lg transition-colors"
            >
              Our Process
            </a>
          </div>
          {/* Trust bar */}
          <div className="flex flex-wrap gap-8 mt-12 text-sm text-gray-400">
            <span>1,000+ Trained Moderators</span>
            <span>150+ Languages</span>
            <span>ISPOR Compliant</span>
          </div>
        </div>
      </section>

      {/* What is Cognitive Debriefing */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold">What is Cognitive Debriefing?</h2>
          <p className="mt-4 text-gray-600 max-w-3xl">
            Cognitive debriefing is a critical step in linguistic validation where native-speaking
            patients review translated instruments to ensure clarity, cultural relevance, and
            conceptual equivalence.
          </p>
        </div>
      </section>

      {/* Process */}
      <section id="process" className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold">Our Process</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mt-8">
            {[
              {
                step: '1',
                title: 'Participant Recruitment',
                desc: 'We recruit 5-8 participants per language matching your target population.',
              },
              {
                step: '2',
                title: 'Interview Conduct',
                desc: 'Trained moderators conduct structured interviews via video, phone, or in-person.',
              },
              {
                step: '3',
                title: 'Analysis & Reporting',
                desc: 'Comprehensive analysis of comprehension issues and recommendations.',
              },
              {
                step: '4',
                title: 'Revision Support',
                desc: 'We support revisions and re-testing if needed.',
              },
            ].map((item) => (
              <div key={item.step} className="bg-white p-6 rounded-xl shadow-sm">
                <div className="w-10 h-10 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center font-bold">
                  {item.step}
                </div>
                <h3 className="font-semibold mt-4">{item.title}</h3>
                <p className="text-gray-600 text-sm mt-2">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Populations */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold">Specialized Populations</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-8">
            {['Pediatric', 'Geriatric', 'Rare Disease', 'Cognitive Impairment', 'Caregiver/Observer'].map(
              (pop) => (
                <div
                  key={pop}
                  className="bg-teal-50 text-teal-800 p-4 rounded-lg text-center font-medium"
                >
                  {pop}
                </div>
              )
            )}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold">Frequently Asked Questions</h2>
          <div className="mt-8 space-y-4 max-w-3xl">
            {[
              {
                q: 'How many participants are needed?',
                a: 'ISPOR recommends 5-8 participants per language for cognitive debriefing.',
              },
              {
                q: 'What interview formats do you offer?',
                a: 'We offer video call, phone, and in-person interviews depending on your needs and location.',
              },
              {
                q: 'How long does cognitive debriefing take?',
                a: 'Typically 2-4 weeks depending on the number of languages and participant availability.',
              },
              {
                q: 'Can you recruit specialized populations?',
                a: 'Yes, we have experience recruiting pediatric, geriatric, rare disease, and cognitively impaired patients.',
              },
              {
                q: 'What deliverables will I receive?',
                a: 'A comprehensive report with participant feedback, comprehension issues, and recommendations for each language.',
              },
            ].map((faq, i) => (
              <details key={i} className="bg-white p-4 rounded-lg shadow-sm">
                <summary className="font-semibold cursor-pointer">{faq.q}</summary>
                <p className="mt-2 text-gray-600">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Quote Form */}
      <section id="quote" className="py-16">
        <div className="container mx-auto px-4 max-w-3xl">
          <h2 className="text-3xl font-bold text-center">Request a Quote</h2>
          <p className="text-gray-600 text-center mt-2">Get a customized quote within 24 hours.</p>
          <div className="mt-8 bg-white p-8 rounded-xl shadow-lg">
            <CognitiveDebriefingForm />
          </div>
        </div>
      </section>

      {/* Schema Markup */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Service',
            name: 'Cognitive Debriefing Services',
            provider: {
              '@type': 'Organization',
              name: 'Cethos Solutions Inc.',
              url: 'https://cethos.com',
            },
            description:
              'ISPOR-compliant cognitive debriefing services for linguistic validation of clinical outcome assessments.',
            areaServed: 'Worldwide',
          }),
        }}
      />
    </>
  )
}
