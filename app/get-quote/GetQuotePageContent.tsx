'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { trackQuoteSubmission } from '@/lib/tracking'

const schema = z.object({
  fullName: z.string().min(2, 'Name required'),
  email: z.string().email('Valid email required'),
  phone: z.string().min(10, 'Phone required'),
  companyName: z.string().min(2, 'Company name required'),
  jobTitle: z.string().optional(),
  serviceType: z.string().min(1, 'Select a service'),
  industry: z.string().optional(),
  sourceLanguage: z.string().min(1, 'Select source language'),
  targetLanguages: z.array(z.string()).min(1, 'Select at least one target language'),
  wordCount: z.number().optional(),
  deadline: z.string().optional(),
  projectDescription: z.string().min(10, 'Describe your project'),
})

type FormData = z.infer<typeof schema>

const serviceTypes = [
  { value: 'life-sciences', label: 'Life Sciences Translation' },
  { value: 'cognitive-debriefing', label: 'Cognitive Debriefing' },
  { value: 'clinician-review', label: 'Clinician Review' },
  { value: 'legal', label: 'Legal Translation' },
  { value: 'certified', label: 'Certified Translation' },
  { value: 'business', label: 'Business Translation' },
  { value: 'software', label: 'Software Localization' },
  { value: 'multimedia', label: 'Multimedia Localization' },
  { value: 'interpretation', label: 'Interpretation Services' },
  { value: 'general', label: 'General Translation' },
]

const industries = [
  { value: 'pharmaceutical', label: 'Pharmaceutical' },
  { value: 'medical-devices', label: 'Medical Devices' },
  { value: 'biotech', label: 'Biotechnology' },
  { value: 'cro', label: 'CRO/Clinical Research' },
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'legal', label: 'Legal' },
  { value: 'finance', label: 'Finance' },
  { value: 'technology', label: 'Technology' },
  { value: 'manufacturing', label: 'Manufacturing' },
  { value: 'other', label: 'Other' },
]

const commonLanguages = [
  { value: 'en-US', label: 'English (US)' },
  { value: 'en-GB', label: 'English (UK)' },
  { value: 'es-ES', label: 'Spanish (Spain)' },
  { value: 'es-MX', label: 'Spanish (Mexico)' },
  { value: 'es-419', label: 'Spanish (Latin America)' },
  { value: 'fr-FR', label: 'French (France)' },
  { value: 'fr-CA', label: 'French (Canada)' },
  { value: 'de-DE', label: 'German' },
  { value: 'it-IT', label: 'Italian' },
  { value: 'pt-BR', label: 'Portuguese (Brazil)' },
  { value: 'pt-PT', label: 'Portuguese (Portugal)' },
  { value: 'ja-JP', label: 'Japanese' },
  { value: 'zh-CN', label: 'Chinese (Simplified)' },
  { value: 'zh-TW', label: 'Chinese (Traditional)' },
  { value: 'ko-KR', label: 'Korean' },
  { value: 'ru-RU', label: 'Russian' },
  { value: 'ar-SA', label: 'Arabic' },
  { value: 'nl-NL', label: 'Dutch' },
  { value: 'pl-PL', label: 'Polish' },
  { value: 'sv-SE', label: 'Swedish' },
  { value: 'da-DK', label: 'Danish' },
  { value: 'fi-FI', label: 'Finnish' },
  { value: 'no-NO', label: 'Norwegian' },
  { value: 'cs-CZ', label: 'Czech' },
  { value: 'hu-HU', label: 'Hungarian' },
  { value: 'tr-TR', label: 'Turkish' },
  { value: 'el-GR', label: 'Greek' },
  { value: 'he-IL', label: 'Hebrew' },
  { value: 'th-TH', label: 'Thai' },
  { value: 'vi-VN', label: 'Vietnamese' },
]

export function GetQuotePageContent() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedTargetLanguages, setSelectedTargetLanguages] = useState<string[]>([])

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      targetLanguages: [],
    },
  })

  const handleTargetLanguageChange = (language: string, checked: boolean) => {
    const updated = checked
      ? [...selectedTargetLanguages, language]
      : selectedTargetLanguages.filter((l) => l !== language)
    setSelectedTargetLanguages(updated)
    setValue('targetLanguages', updated)
  }

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append('serviceType', data.serviceType)
      formData.append('fullName', data.fullName)
      formData.append('email', data.email)
      formData.append('phone', data.phone)
      formData.append('companyName', data.companyName)
      if (data.jobTitle) formData.append('jobTitle', data.jobTitle)
      if (data.industry) formData.append('industry', data.industry)
      formData.append('sourceLanguage', data.sourceLanguage)
      formData.append('targetLanguages', JSON.stringify(data.targetLanguages))
      if (data.wordCount) formData.append('wordCount', String(data.wordCount))
      if (data.deadline) formData.append('deadline', data.deadline)
      formData.append('projectDescription', data.projectDescription)

      const response = await fetch('/api/quote', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const result = await response.json()
        throw new Error(result.error || 'Submission failed')
      }

      setIsSuccess(true)
      trackQuoteSubmission(data.serviceType, 'get-quote-page')
    } catch (err) {
      console.error(err)
      setError(err instanceof Error ? err.message : 'Failed to submit. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSuccess) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-navy-900">Thank You!</h2>
          <p className="text-gray-600 mt-4 text-lg">
            Your quote request has been received. Our team will review your requirements and get back to you within 24 hours.
          </p>
          <a
            href="/"
            className="inline-block mt-8 bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 px-8 rounded-lg transition-colors"
          >
            Back to Home
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="py-16">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-navy-900">Get a Quote</h1>
            <p className="text-gray-600 mt-4 text-lg">
              Fill out the form below and receive a customized quote within 24 hours.
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                  {error}
                </div>
              )}

              {/* Contact Information */}
              <div>
                <h2 className="text-xl font-semibold mb-4 pb-2 border-b">Contact Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Full Name *</label>
                    <input
                      {...register('fullName')}
                      className="w-full border rounded-lg p-3"
                      placeholder="John Smith"
                    />
                    {errors.fullName && (
                      <p className="text-red-500 text-sm mt-1">{errors.fullName.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Email *</label>
                    <input
                      type="email"
                      {...register('email')}
                      className="w-full border rounded-lg p-3"
                      placeholder="john@company.com"
                    />
                    {errors.email && (
                      <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Phone *</label>
                    <input
                      {...register('phone')}
                      className="w-full border rounded-lg p-3"
                      placeholder="+1 (555) 123-4567"
                    />
                    {errors.phone && (
                      <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Company *</label>
                    <input
                      {...register('companyName')}
                      className="w-full border rounded-lg p-3"
                      placeholder="Company Inc."
                    />
                    {errors.companyName && (
                      <p className="text-red-500 text-sm mt-1">{errors.companyName.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Job Title</label>
                    <input
                      {...register('jobTitle')}
                      className="w-full border rounded-lg p-3"
                      placeholder="Project Manager"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Industry</label>
                    <select {...register('industry')} className="w-full border rounded-lg p-3">
                      <option value="">Select...</option>
                      {industries.map((i) => (
                        <option key={i.value} value={i.value}>
                          {i.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Project Details */}
              <div>
                <h2 className="text-xl font-semibold mb-4 pb-2 border-b">Project Details</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Service Type *</label>
                    <select {...register('serviceType')} className="w-full border rounded-lg p-3">
                      <option value="">Select a service...</option>
                      {serviceTypes.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                    {errors.serviceType && (
                      <p className="text-red-500 text-sm mt-1">{errors.serviceType.message}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Source Language *</label>
                      <select {...register('sourceLanguage')} className="w-full border rounded-lg p-3">
                        <option value="">Select...</option>
                        {commonLanguages.map((l) => (
                          <option key={l.value} value={l.value}>
                            {l.label}
                          </option>
                        ))}
                      </select>
                      {errors.sourceLanguage && (
                        <p className="text-red-500 text-sm mt-1">{errors.sourceLanguage.message}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Word Count (approx)</label>
                      <input
                        type="number"
                        {...register('wordCount', { valueAsNumber: true })}
                        className="w-full border rounded-lg p-3"
                        placeholder="e.g., 5000"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Target Languages *</label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 max-h-48 overflow-y-auto border rounded-lg p-3">
                      {commonLanguages.map((l) => (
                        <label key={l.value} className="flex items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            checked={selectedTargetLanguages.includes(l.value)}
                            onChange={(e) => handleTargetLanguageChange(l.value, e.target.checked)}
                            className="rounded"
                          />
                          {l.label}
                        </label>
                      ))}
                    </div>
                    {errors.targetLanguages && (
                      <p className="text-red-500 text-sm mt-1">{errors.targetLanguages.message}</p>
                    )}
                    {selectedTargetLanguages.length > 0 && (
                      <p className="text-sm text-gray-500 mt-2">
                        {selectedTargetLanguages.length} language(s) selected
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Deadline</label>
                    <input
                      type="date"
                      {...register('deadline')}
                      className="w-full border rounded-lg p-3"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Project Description *</label>
                    <textarea
                      {...register('projectDescription')}
                      rows={5}
                      className="w-full border rounded-lg p-3"
                      placeholder="Please describe your project, including document types, specific requirements, and any other relevant details..."
                    />
                    {errors.projectDescription && (
                      <p className="text-red-500 text-sm mt-1">{errors.projectDescription.message}</p>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white font-semibold py-4 px-6 rounded-lg transition-colors text-lg"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Quote Request'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
