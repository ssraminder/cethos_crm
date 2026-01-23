import { Metadata } from 'next'
import { ClinicianReviewForm } from '@/components/forms/ClinicianReviewForm'

export const metadata: Metadata = {
  title: 'Clinician Review Services | Cethos',
  description:
    'Expert medical review by 300+ board-certified physicians, PharmDs, and specialist nurses across 25+ therapeutic areas.',
  keywords: [
    'clinician review',
    'medical review',
    'physician review',
    'clinical translation review',
  ],
}

export default function ClinicianReviewPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-br from-navy-900 to-navy-800 text-white py-20">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-bold">Clinician Review Services</h1>
          <p className="text-xl mt-4 text-gray-300 max-w-2xl">
            Expert medical review by board-certified physicians and healthcare professionals to
            ensure clinical accuracy.
          </p>
          <div className="flex gap-4 mt-8">
            <a
              href="#quote"
              className="bg-teal-600 hover:bg-teal-700 px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              Get a Quote
            </a>
            <a
              href="#reviewers"
              className="border border-white/30 hover:bg-white/10 px-6 py-3 rounded-lg transition-colors"
            >
              Our Reviewers
            </a>
          </div>
          <div className="flex flex-wrap gap-8 mt-12 text-sm text-gray-400">
            <span>300+ Medical Professionals</span>
            <span>25+ Therapeutic Areas</span>
            <span>48-Hour Turnaround Available</span>
          </div>
        </div>
      </section>

      {/* Why Clinician Review */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold">Why Clinician Review?</h2>
          <p className="mt-4 text-gray-600 max-w-3xl">
            Clinician review ensures that translated clinical documents maintain medical accuracy,
            use appropriate terminology, and are suitable for healthcare professionals in the target
            market.
          </p>
        </div>
      </section>

      {/* Reviewer Types */}
      <section id="reviewers" className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold">Our Reviewer Network</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
            {[
              {
                title: 'Physicians (MD)',
                count: '150+',
                desc: 'Board-certified across specialties',
              },
              { title: 'PharmDs', count: '80+', desc: 'Clinical pharmacy expertise' },
              {
                title: 'Specialist Nurses',
                count: '50+',
                desc: 'Oncology, cardiology, neurology',
              },
              {
                title: 'Subject Experts',
                count: '20+',
                desc: 'Regulatory, safety, medical writing',
              },
            ].map((r) => (
              <div key={r.title} className="bg-white p-6 rounded-xl shadow-sm">
                <div className="text-3xl font-bold text-teal-600">{r.count}</div>
                <h3 className="font-semibold mt-2">{r.title}</h3>
                <p className="text-gray-600 text-sm mt-1">{r.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Document Types */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold">Documents We Review</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-8">
            {[
              'PRO Instruments',
              'ClinRO Instruments',
              'Clinical Protocols',
              'Informed Consent Forms',
              'Product Labeling',
              'Safety Documentation',
              'Patient Materials',
              'Medical Device IFUs',
              'Regulatory Submissions',
            ].map((doc) => (
              <div key={doc} className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                <span className="text-teal-600">&#10003;</span>
                <span>{doc}</span>
              </div>
            ))}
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
                q: 'What qualifications do your reviewers have?',
                a: 'All reviewers are licensed healthcare professionals with native-level language proficiency and subject matter expertise.',
              },
              {
                q: 'Can you match a specific specialty?',
                a: 'Yes, we can match reviewers by therapeutic area (oncology, cardiology, neurology, etc.) or document type.',
              },
              {
                q: 'What is your turnaround time?',
                a: 'Standard turnaround is 5-7 business days. Urgent 48-72 hour service is available.',
              },
              {
                q: 'What deliverables will I receive?',
                a: 'Annotated documents with tracked changes, a summary report, and certification of review.',
              },
              {
                q: 'Is clinician review required for regulatory submissions?',
                a: 'While not always mandatory, clinician review is considered best practice for patient-facing materials and labeling.',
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
            <ClinicianReviewForm />
          </div>
        </div>
      </section>

      {/* Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Service',
            name: 'Clinician Review Services',
            provider: {
              '@type': 'Organization',
              name: 'Cethos Solutions Inc.',
              url: 'https://cethos.com',
            },
            description:
              'Expert medical review by board-certified healthcare professionals for clinical translations.',
            areaServed: 'Worldwide',
          }),
        }}
      />
    </>
  )
}
