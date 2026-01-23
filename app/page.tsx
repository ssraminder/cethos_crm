import { LandingQuoteForm } from '@/components/landing/LandingQuoteForm'
import Link from 'next/link'

const industries = [
  {
    name: 'Life Sciences',
    description: 'Clinical trials, regulatory submissions, PRO instruments, and more.',
    icon: '🧬',
  },
  {
    name: 'Legal',
    description: 'Contracts, patents, court documents, and legal correspondence.',
    icon: '⚖️',
  },
  {
    name: 'Technology',
    description: 'Software localization, UI/UX, technical documentation.',
    icon: '💻',
  },
  {
    name: 'Finance',
    description: 'Financial reports, banking documents, investment materials.',
    icon: '📊',
  },
]

const services = [
  {
    title: 'Cognitive Debriefing',
    description: 'ISPOR-compliant patient interviews for linguistic validation.',
    href: '/services/life-sciences/cognitive-debriefing',
  },
  {
    title: 'Clinician Review',
    description: 'Expert medical review by board-certified healthcare professionals.',
    href: '/services/life-sciences/clinician-review',
  },
  {
    title: 'Life Sciences Translation',
    description: 'Regulatory, clinical, and scientific document translation.',
    href: '/services/life-sciences',
  },
  {
    title: 'Certified Translation',
    description: 'Official certified translations for legal and immigration purposes.',
    href: '/services/certified',
  },
]

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-br from-navy-900 to-navy-800 text-white py-24">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                Professional Translation & Localization Services
              </h1>
              <p className="text-xl mt-6 text-gray-300 max-w-xl">
                Expert linguistic services for life sciences, legal, and business industries. 150+ languages, 1,000+ specialists.
              </p>
              <div className="flex flex-wrap gap-4 mt-8">
                <Link
                  href="/get-quote"
                  className="bg-teal-600 hover:bg-teal-700 px-8 py-4 rounded-lg font-semibold transition-colors"
                >
                  Get a Free Quote
                </Link>
                <Link
                  href="#services"
                  className="border border-white/30 hover:bg-white/10 px-8 py-4 rounded-lg transition-colors"
                >
                  Our Services
                </Link>
              </div>
              <div className="flex flex-wrap gap-8 mt-12 text-sm text-gray-400">
                <span>150+ Languages</span>
                <span>1,000+ Specialists</span>
                <span>ISO Certified</span>
              </div>
            </div>
            <div className="bg-white p-8 rounded-xl shadow-2xl">
              <h3 className="text-navy-900 text-2xl font-bold mb-6">Quick Quote</h3>
              <LandingQuoteForm formLocation="homepage-hero" />
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center">Our Services</h2>
          <p className="text-gray-600 text-center mt-4 max-w-2xl mx-auto">
            Comprehensive linguistic services tailored to your industry needs.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
            {services.map((service) => (
              <Link
                key={service.title}
                href={service.href}
                className="bg-white p-6 rounded-xl border hover:shadow-lg hover:border-teal-200 transition-all group"
              >
                <h3 className="font-semibold text-lg group-hover:text-teal-600 transition-colors">
                  {service.title}
                </h3>
                <p className="text-gray-600 text-sm mt-2">{service.description}</p>
                <span className="inline-block mt-4 text-teal-600 text-sm font-medium">
                  Learn more &rarr;
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Industries */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center">Industries We Serve</h2>
          <p className="text-gray-600 text-center mt-4 max-w-2xl mx-auto">
            Specialized expertise across key sectors.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-12">
            {industries.map((industry) => (
              <div
                key={industry.name}
                className="industry-card bg-white p-6 rounded-xl border"
              >
                <div className="w-14 h-14 bg-teal-50 rounded-xl flex items-center justify-center text-2xl">
                  {industry.icon}
                </div>
                <h3 className="font-semibold text-lg mt-4">{industry.name}</h3>
                <p className="text-gray-600 text-sm mt-2 industry-card-content">
                  {industry.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-teal-600">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white">Ready to Get Started?</h2>
          <p className="text-teal-100 mt-4 text-lg max-w-2xl mx-auto">
            Get a free quote within 24 hours. No commitment required.
          </p>
          <Link
            href="/get-quote"
            className="inline-block mt-8 bg-white hover:bg-gray-100 text-teal-700 font-semibold py-4 px-8 rounded-lg transition-colors"
          >
            Request a Quote
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-navy-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="font-bold text-xl">Cethos</h3>
              <p className="text-gray-400 mt-2 text-sm">
                Professional translation and localization services.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Services</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="/services/life-sciences/cognitive-debriefing" className="hover:text-white">Cognitive Debriefing</Link></li>
                <li><Link href="/services/life-sciences/clinician-review" className="hover:text-white">Clinician Review</Link></li>
                <li><Link href="/services/life-sciences" className="hover:text-white">Life Sciences</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="/about" className="hover:text-white">About Us</Link></li>
                <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
                <li><Link href="/careers" className="hover:text-white">Careers</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Contact</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>info@cethos.com</li>
                <li>+1 (800) 123-4567</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; {new Date().getFullYear()} Cethos Solutions Inc. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </>
  )
}
