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
  companyName: z.string().optional(),
  serviceType: z.string().min(1, 'Select a service'),
  sourceLanguage: z.string().min(1, 'Select source language'),
  targetLanguages: z.string().min(1, 'Enter target languages'),
  projectDescription: z.string().min(10, 'Describe your project'),
})

type FormData = z.infer<typeof schema>

const serviceTypes = [
  { value: 'life-sciences', label: 'Life Sciences' },
  { value: 'legal', label: 'Legal Translation' },
  { value: 'certified', label: 'Certified Translation' },
  { value: 'business', label: 'Business Translation' },
  { value: 'software', label: 'Software Localization' },
  { value: 'multimedia', label: 'Multimedia' },
  { value: 'interpretation', label: 'Interpretation' },
  { value: 'general', label: 'General Translation' },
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
  { value: 'ja-JP', label: 'Japanese' },
  { value: 'zh-CN', label: 'Chinese (Simplified)' },
  { value: 'ko-KR', label: 'Korean' },
  { value: 'ar-SA', label: 'Arabic' },
  { value: 'ru-RU', label: 'Russian' },
]

interface LandingQuoteFormProps {
  formLocation?: string
}

export function LandingQuoteForm({ formLocation = 'landing-page' }: LandingQuoteFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append('serviceType', data.serviceType)
      formData.append('fullName', data.fullName)
      formData.append('email', data.email)
      formData.append('phone', data.phone)
      if (data.companyName) formData.append('companyName', data.companyName)
      formData.append('sourceLanguage', data.sourceLanguage)
      formData.append('targetLanguages', JSON.stringify(data.targetLanguages.split(',').map((l) => l.trim())))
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
      trackQuoteSubmission(data.serviceType, formLocation)
    } catch (err) {
      console.error(err)
      setError(err instanceof Error ? err.message : 'Failed to submit. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSuccess) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-2xl font-semibold text-navy-900">Thank You!</h3>
        <p className="text-gray-600 mt-2">We&apos;ll be in touch within 24 hours.</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Full Name *</label>
          <input
            {...register('fullName')}
            className="w-full border rounded-lg p-3"
            placeholder="Your name"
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
            placeholder="your@email.com"
          />
          {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Phone *</label>
          <input
            {...register('phone')}
            className="w-full border rounded-lg p-3"
            placeholder="+1 (555) 123-4567"
          />
          {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Company</label>
          <input
            {...register('companyName')}
            className="w-full border rounded-lg p-3"
            placeholder="Company name"
          />
        </div>
      </div>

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
          <label className="block text-sm font-medium mb-1">Target Languages *</label>
          <input
            {...register('targetLanguages')}
            className="w-full border rounded-lg p-3"
            placeholder="Spanish, French, German..."
          />
          {errors.targetLanguages && (
            <p className="text-red-500 text-sm mt-1">{errors.targetLanguages.message}</p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Project Description *</label>
        <textarea
          {...register('projectDescription')}
          rows={3}
          className="w-full border rounded-lg p-3"
          placeholder="Tell us about your project..."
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
        {isSubmitting ? 'Submitting...' : 'Get Free Quote'}
      </button>
    </form>
  )
}
