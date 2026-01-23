import { Metadata } from 'next'
import Link from 'next/link'
import { ClinicianReviewForm } from '@/components/forms/ClinicianReviewForm'

// SEO Metadata
export const metadata: Metadata = {
  title: 'Clinician Review Services | Medical Expert Translation Review | Cethos',
  description: 'Expert clinical review by 300+ board-certified physicians, PharmDs, and specialist nurses. Medical accuracy verification for PRO instruments, protocols, ICFs, and regulatory documents.',
  keywords: [
    'clinician review',
    'medical review',
    'physician review',
    'clinical translation review',
    'PRO review',
    'ClinRO review',
    'medical expert review',
    'pharmaceutical translation review',
    'ICF review',
    'protocol review',
    'regulatory document review'
  ],
  openGraph: {
    title: 'Clinician Review Services | Cethos',
    description: 'Expert medical review by 300+ board-certified physicians and healthcare professionals.',
    url: 'https://cethos.com/services/life-sciences/clinician-review',
    siteName: 'Cethos Solutions Inc.',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: 'https://cethos.com/og/clinician-review.jpg',
        width: 1200,
        height: 630,
        alt: 'Cethos Clinician Review Services',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Clinician Review Services | Cethos',
    description: 'Expert medical review by 300+ board-certified physicians and healthcare professionals.',
  },
  alternates: {
    canonical: 'https://cethos.com/services/life-sciences/clinician-review',
  },
  robots: {
    index: true,
    follow: true,
  },
}

// Structured Data
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": "https://cethos.com/services/life-sciences/clinician-review#service",
      "name": "Clinician Review Services",
      "description": "Expert medical review by board-certified physicians, PharmDs, and specialist nurses to ensure clinical accuracy of translated documents.",
      "provider": {
        "@type": "Organization",
        "name": "Cethos Solutions Inc.",
        "url": "https://cethos.com"
      },
      "serviceType": "Medical Translation Review",
      "areaServed": {
        "@type": "Place",
        "name": "Worldwide"
      }
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://cethos.com"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Services",
          "item": "https://cethos.com/services"
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "Life Sciences",
          "item": "https://cethos.com/services/life-sciences"
        },
        {
          "@type": "ListItem",
          "position": 4,
          "name": "Clinician Review",
          "item": "https://cethos.com/services/life-sciences/clinician-review"
        }
      ]
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "What qualifications do your clinical reviewers have?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "All reviewers are licensed healthcare professionals including board-certified physicians (MDs, DOs), PharmDs, specialist nurses, and clinical researchers with native-level language proficiency and subject matter expertise."
          }
        },
        {
          "@type": "Question",
          "name": "Can you match reviewers to specific therapeutic areas?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes, we can match reviewers by therapeutic area (oncology, cardiology, neurology, etc.) or document type to ensure expert review by clinicians with relevant clinical experience."
          }
        },
        {
          "@type": "Question",
          "name": "What is the turnaround time for clinician review?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Standard turnaround is 5-7 business days. Urgent 48-72 hour service is available for time-sensitive projects."
          }
        },
        {
          "@type": "Question",
          "name": "What deliverables are included with clinician review?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Deliverables include annotated documents with tracked changes, a summary report of findings and recommendations, and certification of clinical review completion."
          }
        },
        {
          "@type": "Question",
          "name": "Is clinician review required for regulatory submissions?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "While not always mandatory, clinician review is considered best practice for patient-facing materials, product labeling, and clinical documents to ensure medical accuracy and regulatory compliance."
          }
        }
      ]
    }
  ]
}

export default function ClinicianReviewPage() {
  return (
    <>
      {/* Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* Breadcrumb */}
      <nav className="bg-gray-50 py-3 border-b" aria-label="Breadcrumb">
        <div className="container mx-auto px-4">
          <ol className="flex items-center space-x-2 text-sm">
            <li><Link href="/" className="text-gray-500 hover:text-teal-600">Home</Link></li>
            <li className="text-gray-400">/</li>
            <li><Link href="/services" className="text-gray-500 hover:text-teal-600">Services</Link></li>
            <li className="text-gray-400">/</li>
            <li><Link href="/services/life-sciences" className="text-gray-500 hover:text-teal-600">Life Sciences</Link></li>
            <li className="text-gray-400">/</li>
            <li className="text-gray-900 font-medium">Clinician Review</li>
          </ol>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-gradient-to-br from-navy-900 to-navy-800 text-white py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl">
            <span className="inline-block bg-teal-600/20 text-teal-300 text-sm font-medium px-3 py-1 rounded-full mb-4">
              Life Sciences Translation
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
              Clinician Review Services
            </h1>
            <p className="text-xl md:text-2xl mt-6 text-gray-300 max-w-3xl">
              Expert medical review by board-certified physicians and healthcare professionals
              to ensure clinical accuracy of your translated documents.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 mt-8">
              <a
                href="#quote-form"
                className="inline-flex items-center justify-center bg-teal-600 hover:bg-teal-700 text-white font-semibold px-8 py-4 rounded-lg transition-colors"
              >
                Get a Quote
              </a>
              <a
                href="#reviewers"
                className="inline-flex items-center justify-center border border-white/30 hover:bg-white/10 text-white font-semibold px-8 py-4 rounded-lg transition-colors"
              >
                Our Reviewers
              </a>
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-wrap gap-6 mt-12 text-sm text-gray-400">
              <span className="flex items-center gap-2">
                <svg className="w-5 h-5 text-teal-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                300+ Medical Professionals
              </span>
              <span className="flex items-center gap-2">
                <svg className="w-5 h-5 text-teal-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                25+ Therapeutic Areas
              </span>
              <span className="flex items-center gap-2">
                <svg className="w-5 h-5 text-teal-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                48-Hour Urgent Service
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Why Clinician Review */}
      <section className="py-16 md:py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl">
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900">
              Why Clinician Review?
            </h2>
            <p className="mt-6 text-lg text-gray-600 leading-relaxed">
              Clinician review ensures that translated clinical documents maintain medical accuracy,
              use appropriate terminology, and are suitable for healthcare professionals and patients
              in the target market.
            </p>
            <p className="mt-4 text-lg text-gray-600 leading-relaxed">
              Our network of <strong>300+ board-certified physicians, PharmDs, and specialist nurses</strong> provides
              expert review across <strong>25+ therapeutic areas</strong> to identify and correct clinical inaccuracies
              that may have been introduced during translation.
            </p>
          </div>
        </div>
      </section>

      {/* Reviewer Network */}
      <section id="reviewers" className="py-16 md:py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-navy-900">
            Our Reviewer Network
          </h2>
          <p className="mt-4 text-lg text-gray-600 max-w-3xl">
            All reviewers are licensed healthcare professionals with native-level language proficiency
            and relevant clinical experience.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-10">
            {[
              { title: 'Physicians (MD/DO)', count: '150+', desc: 'Board-certified across specialties' },
              { title: 'PharmDs', count: '80+', desc: 'Clinical pharmacy expertise' },
              { title: 'Specialist Nurses', count: '50+', desc: 'Oncology, cardiology, neurology' },
              { title: 'Subject Experts', count: '20+', desc: 'Regulatory, safety, medical writing' },
            ].map((reviewer) => (
              <div key={reviewer.title} className="bg-white p-6 rounded-xl shadow-sm">
                <div className="text-4xl font-bold text-teal-600">{reviewer.count}</div>
                <h3 className="font-semibold text-navy-900 mt-2">{reviewer.title}</h3>
                <p className="text-gray-600 text-sm mt-1">{reviewer.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Documents We Review */}
      <section className="py-16 md:py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-navy-900">
            Documents We Review
          </h2>
          <p className="mt-4 text-lg text-gray-600 max-w-3xl">
            Our clinical reviewers provide expert assessment across all types of medical and clinical documentation.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-10">
            {[
              'PRO Instruments',
              'ClinRO Instruments',
              'Clinical Protocols',
              'Informed Consent Forms',
              'Product Labeling (SmPC/PIL)',
              'Safety Documentation',
              'Patient Education Materials',
              'Medical Device IFUs',
              'Regulatory Submissions',
            ].map((doc) => (
              <div key={doc} className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <svg className="w-5 h-5 text-teal-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span className="text-navy-900">{doc}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Therapeutic Areas */}
      <section className="py-16 md:py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-navy-900">
            Therapeutic Areas
          </h2>
          <p className="mt-4 text-lg text-gray-600 max-w-3xl">
            We match clinician reviewers to your specific therapeutic area for maximum relevance and expertise.
          </p>

          <div className="flex flex-wrap gap-3 mt-10">
            {[
              'Oncology & Hematology',
              'Central Nervous System',
              'Cardiology',
              'Dermatology',
              'Endocrinology & Diabetes',
              'Gastroenterology',
              'Respiratory',
              'Rheumatology',
              'Ophthalmology',
              'Rare Diseases',
              'Pediatrics',
              'Psychiatry',
              'Infectious Disease',
              'Immunology',
              'Nephrology',
            ].map((area) => (
              <span
                key={area}
                className="bg-white px-4 py-2 rounded-full text-navy-900 text-sm border border-gray-200"
              >
                {area}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="py-16 md:py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-navy-900">
            Our Review Process
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-10">
            {[
              { step: '1', title: 'Requirement Analysis', desc: 'We assess your document type, therapeutic area, and reviewer requirements.' },
              { step: '2', title: 'Reviewer Matching', desc: 'We match a qualified clinician with relevant expertise and language proficiency.' },
              { step: '3', title: 'Clinical Review', desc: 'Thorough review for medical accuracy, terminology, and clinical appropriateness.' },
              { step: '4', title: 'Report & Delivery', desc: 'Annotated document with tracked changes and summary report.' },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="w-12 h-12 bg-teal-600 text-white rounded-full flex items-center justify-center font-bold text-xl mx-auto">
                  {item.step}
                </div>
                <h3 className="font-semibold text-lg mt-4 text-navy-900">{item.title}</h3>
                <p className="text-gray-600 mt-2">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 md:py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-navy-900">
            Frequently Asked Questions
          </h2>

          <div className="mt-10 space-y-4 max-w-3xl">
            {[
              {
                q: 'What qualifications do your clinical reviewers have?',
                a: 'All reviewers are licensed healthcare professionals including board-certified physicians (MDs, DOs), PharmDs, specialist nurses, and clinical researchers with native-level language proficiency and subject matter expertise.'
              },
              {
                q: 'Can you match reviewers to specific therapeutic areas?',
                a: 'Yes, we can match reviewers by therapeutic area (oncology, cardiology, neurology, etc.) or document type to ensure expert review by clinicians with relevant clinical experience.'
              },
              {
                q: 'What is the turnaround time for clinician review?',
                a: 'Standard turnaround is 5-7 business days. Urgent 48-72 hour service is available for time-sensitive projects.'
              },
              {
                q: 'What deliverables are included with clinician review?',
                a: 'Deliverables include annotated documents with tracked changes, a summary report of findings and recommendations, and certification of clinical review completion.'
              },
              {
                q: 'Is clinician review required for regulatory submissions?',
                a: 'While not always mandatory, clinician review is considered best practice for patient-facing materials, product labeling, and clinical documents to ensure medical accuracy and regulatory compliance.'
              },
            ].map((faq, i) => (
              <details key={i} className="bg-white rounded-xl">
                <summary className="p-5 font-semibold text-navy-900 cursor-pointer hover:text-teal-600">
                  {faq.q}
                </summary>
                <p className="px-5 pb-5 text-gray-600">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Quote Form */}
      <section id="quote-form" className="py-16 md:py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <div className="text-center">
              <h2 className="text-3xl md:text-4xl font-bold text-navy-900">
                Request a Clinician Review Quote
              </h2>
              <p className="text-lg text-gray-600 mt-4">
                Get a customized quote within 24 hours with matched reviewer recommendations.
              </p>
            </div>

            <div className="mt-10 bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
              <ClinicianReviewForm />
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-20 bg-navy-900 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold">
            Ensure Clinical Accuracy
          </h2>
          <p className="mt-4 text-xl text-gray-300 max-w-2xl mx-auto">
            Partner with Cethos for expert medical review by board-certified healthcare professionals.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
            <a
              href="#quote-form"
              className="inline-flex items-center justify-center bg-teal-600 hover:bg-teal-700 text-white font-semibold px-8 py-4 rounded-lg transition-colors"
            >
              Get Your Free Quote
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center border border-white/30 hover:bg-white/10 text-white font-semibold px-8 py-4 rounded-lg transition-colors"
            >
              Contact Us
            </Link>
          </div>
          <p className="mt-6 text-sm text-gray-400">
            No commitment required | Response within 24 hours | 300+ medical professionals
          </p>
        </div>
      </section>
    </>
  )
}
