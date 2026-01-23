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
  companyName: z.string().min(2, 'Company required'),
  jobTitle: z.string().optional(),
  documentType: z.string().min(1, 'Select document type'),
  therapeuticArea: z.string().optional(),
  reviewerType: z.string().min(1, 'Select reviewer type'),
  specialtyRequired: z.string().optional(),
  numberOfLanguages: z.number().min(1),
  wordCount: z.number().optional(),
  turnaround: z.string().min(1, 'Select turnaround'),
  sourceLanguage: z.string().min(1, 'Source language required'),
  targetLanguages: z.array(z.string()).min(1, 'Select at least one target'),
  projectDescription: z.string().min(10, 'Describe your project'),
})

type FormData = z.infer<typeof schema>

const documentTypes = [
  { value: 'pro', label: 'PRO Instrument' },
  { value: 'clinro', label: 'ClinRO Instrument' },
  { value: 'protocol', label: 'Clinical Protocol' },
  { value: 'icf', label: 'Informed Consent Form' },
  { value: 'labeling', label: 'Product Labeling' },
  { value: 'safety', label: 'Safety Documentation' },
  { value: 'other', label: 'Other' },
]

const reviewerTypes = [
  { value: 'physician', label: 'Physician (MD)' },
  { value: 'pharmd', label: 'PharmD' },
  { value: 'nurse', label: 'Specialist Nurse' },
  { value: 'specialist', label: 'Subject Matter Specialist' },
  { value: 'any', label: 'Any Qualified Clinician' },
]

const commonLanguages = [
  { value: 'en-US', label: 'English (US)' },
  { value: 'en-GB', label: 'English (UK)' },
  { value: 'es-ES', label: 'Spanish (Spain)' },
  { value: 'es-MX', label: 'Spanish (Mexico)' },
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
]

export function ClinicianReviewForm() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [selectedTargetLanguages, setSelectedTargetLanguages] = useState<string[]>([])

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      numberOfLanguages: 1,
      targetLanguages: [],
    },
  })

  const reviewerType = watch('reviewerType')

  const handleTargetLanguageChange = (language: string, checked: boolean) => {
    const updated = checked
      ? [...selectedTargetLanguages, language]
      : selectedTargetLanguages.filter((l) => l !== language)
    setSelectedTargetLanguages(updated)
    setValue('targetLanguages', updated)
    setValue('numberOfLanguages', updated.length || 1)
  }

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true)
    try {
      const formData = new FormData()
      formData.append('serviceType', 'clinician-review')

      Object.entries(data).forEach(([key, value]) => {
        if (key === 'targetLanguages') {
          formData.append(key, JSON.stringify(value))
        } else if (value !== undefined && value !== null) {
          formData.append(key, String(value))
        }
      })

      const response = await fetch('/api/quote', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) throw new Error('Submission failed')

      setIsSuccess(true)
      trackQuoteSubmission('clinician-review', 'landing-page')
    } catch (error) {
      console.error(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSuccess) {
    return (
      <div className="text-center py-12">
        <h3 className="text-2xl font-semibold text-navy-900">Thank You!</h3>
        <p className="text-gray-600 mt-2">We&apos;ll be in touch within 24 hours.</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Contact Section */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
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
              placeholder="Pharma Inc."
            />
            {errors.companyName && (
              <p className="text-red-500 text-sm mt-1">{errors.companyName.message}</p>
            )}
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-1">Job Title</label>
            <input
              {...register('jobTitle')}
              className="w-full border rounded-lg p-3"
              placeholder="Clinical Research Manager"
            />
          </div>
        </div>
      </div>

      {/* Service Section */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Review Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Document Type *</label>
            <select {...register('documentType')} className="w-full border rounded-lg p-3">
              <option value="">Select...</option>
              {documentTypes.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            {errors.documentType && (
              <p className="text-red-500 text-sm mt-1">{errors.documentType.message}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Reviewer Type *</label>
            <select {...register('reviewerType')} className="w-full border rounded-lg p-3">
              <option value="">Select...</option>
              {reviewerTypes.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            {errors.reviewerType && (
              <p className="text-red-500 text-sm mt-1">{errors.reviewerType.message}</p>
            )}
          </div>
          {reviewerType === 'specialist' && (
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Required Specialty</label>
              <input
                {...register('specialtyRequired')}
                placeholder="e.g., Oncologist, Cardiologist"
                className="w-full border rounded-lg p-3"
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium mb-1">Therapeutic Area</label>
            <input
              {...register('therapeuticArea')}
              className="w-full border rounded-lg p-3"
              placeholder="e.g., Oncology, Cardiology"
            />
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
      </div>

      {/* Scope Section */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Scope & Timeline</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Number of Languages</label>
            <input
              type="number"
              {...register('numberOfLanguages', { valueAsNumber: true })}
              className="w-full border rounded-lg p-3 bg-gray-50"
              readOnly
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Turnaround *</label>
            <select {...register('turnaround')} className="w-full border rounded-lg p-3">
              <option value="">Select...</option>
              <option value="urgent">Urgent (48-72 hrs)</option>
              <option value="standard">Standard (1 week)</option>
              <option value="flexible">Flexible</option>
            </select>
            {errors.turnaround && (
              <p className="text-red-500 text-sm mt-1">{errors.turnaround.message}</p>
            )}
          </div>
        </div>
      </div>

      {/* Languages Section */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Languages</h3>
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
        </div>
        <div className="mt-4">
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
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium mb-1">Project Description *</label>
        <textarea
          {...register('projectDescription')}
          rows={4}
          className="w-full border rounded-lg p-3"
          placeholder="Please describe your project, including any specific requirements or challenges..."
        />
        {errors.projectDescription && (
          <p className="text-red-500 text-sm mt-1">{errors.projectDescription.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
      >
        {isSubmitting ? 'Submitting...' : 'Request Quote'}
      </button>
    </form>
  )
}
