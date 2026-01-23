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
  instrumentType: z.string().min(1, 'Select instrument type'),
  therapeuticArea: z.string().optional(),
  studyPhase: z.string().optional(),
  targetPopulation: z.string().min(1, 'Select target population'),
  numberOfLanguages: z.number().min(1),
  participantsPerLanguage: z.number().min(1).max(15),
  interviewFormat: z.string().min(1, 'Select interview format'),
  sourceLanguage: z.string().min(1, 'Source language required'),
  targetLanguages: z.array(z.string()).min(1, 'Select at least one target'),
  timeline: z.string().min(1, 'Select timeline'),
  projectDescription: z.string().min(10, 'Describe your project'),
})

type FormData = z.infer<typeof schema>

const instrumentTypes = [
  { value: 'pro', label: 'PRO (Patient-Reported Outcome)' },
  { value: 'clinro', label: 'ClinRO (Clinician-Reported Outcome)' },
  { value: 'obsro', label: 'ObsRO (Observer-Reported Outcome)' },
  { value: 'perfo', label: 'PerfO (Performance Outcome)' },
  { value: 'other', label: 'Other' },
]

const targetPopulations = [
  { value: 'general', label: 'General Adult' },
  { value: 'pediatric', label: 'Pediatric' },
  { value: 'geriatric', label: 'Geriatric' },
  { value: 'rare-disease', label: 'Rare Disease' },
  { value: 'cognitive-impairment', label: 'Cognitive Impairment' },
]

const interviewFormats = [
  { value: 'video', label: 'Video Call' },
  { value: 'phone', label: 'Phone' },
  { value: 'in-person', label: 'In-Person' },
  { value: 'hybrid', label: 'Hybrid' },
]

const studyPhases = [
  { value: 'phase-1', label: 'Phase 1' },
  { value: 'phase-2', label: 'Phase 2' },
  { value: 'phase-3', label: 'Phase 3' },
  { value: 'phase-4', label: 'Phase 4' },
  { value: 'post-market', label: 'Post-Market' },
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

export function CognitiveDebriefingForm() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [selectedTargetLanguages, setSelectedTargetLanguages] = useState<string[]>([])

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      participantsPerLanguage: 5,
      numberOfLanguages: 1,
      targetLanguages: [],
    },
  })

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
      formData.append('serviceType', 'cognitive-debriefing')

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
      trackQuoteSubmission('cognitive-debriefing', 'landing-page')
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
        <h3 className="text-lg font-semibold mb-4">Study Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Instrument Type *</label>
            <select {...register('instrumentType')} className="w-full border rounded-lg p-3">
              <option value="">Select...</option>
              {instrumentTypes.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            {errors.instrumentType && (
              <p className="text-red-500 text-sm mt-1">{errors.instrumentType.message}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Target Population *</label>
            <select {...register('targetPopulation')} className="w-full border rounded-lg p-3">
              <option value="">Select...</option>
              {targetPopulations.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            {errors.targetPopulation && (
              <p className="text-red-500 text-sm mt-1">{errors.targetPopulation.message}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Study Phase</label>
            <select {...register('studyPhase')} className="w-full border rounded-lg p-3">
              <option value="">Select...</option>
              {studyPhases.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Therapeutic Area</label>
            <input
              {...register('therapeuticArea')}
              className="w-full border rounded-lg p-3"
              placeholder="e.g., Oncology, Cardiology"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Interview Format *</label>
            <select {...register('interviewFormat')} className="w-full border rounded-lg p-3">
              <option value="">Select...</option>
              {interviewFormats.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            {errors.interviewFormat && (
              <p className="text-red-500 text-sm mt-1">{errors.interviewFormat.message}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Participants per Language</label>
            <input
              type="number"
              {...register('participantsPerLanguage', { valueAsNumber: true })}
              className="w-full border rounded-lg p-3"
            />
            <p className="text-xs text-gray-500 mt-1">ISPOR recommends 5-8</p>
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
          <div>
            <label className="block text-sm font-medium mb-1">Number of Languages</label>
            <input
              type="number"
              {...register('numberOfLanguages', { valueAsNumber: true })}
              className="w-full border rounded-lg p-3 bg-gray-50"
              readOnly
            />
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

      {/* Timeline */}
      <div>
        <label className="block text-sm font-medium mb-1">Timeline *</label>
        <select {...register('timeline')} className="w-full border rounded-lg p-3">
          <option value="">Select...</option>
          <option value="urgent">Urgent (1-2 weeks)</option>
          <option value="standard">Standard (3-4 weeks)</option>
          <option value="flexible">Flexible</option>
        </select>
        {errors.timeline && (
          <p className="text-red-500 text-sm mt-1">{errors.timeline.message}</p>
        )}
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
