import { NextRequest, NextResponse } from 'next/server'
import * as SibApiV3Sdk from '@sendinblue/client'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

const brevoClient = new SibApiV3Sdk.TransactionalEmailsApi()
brevoClient.setApiKey(
  SibApiV3Sdk.TransactionalEmailsApiApiKeys.apiKey,
  process.env.BREVO_API_KEY!
)

const validServiceTypes = [
  'life-sciences',
  'cognitive-debriefing',
  'clinician-review',
  'certified',
  'business',
  'legal',
  'software',
  'multimedia',
  'interpretation',
  'general',
  'landing-page',
]

const serviceLabels: Record<string, string> = {
  'cognitive-debriefing': 'Cognitive Debriefing',
  'clinician-review': 'Clinician Review',
  'life-sciences': 'Life Sciences',
  certified: 'Certified Translation',
  business: 'Business Translation',
  legal: 'Legal Translation',
  software: 'Software Localization',
  multimedia: 'Multimedia',
  interpretation: 'Interpretation',
  general: 'General',
  'landing-page': 'Landing Page',
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()

    // Extract and validate data
    const serviceType = formData.get('serviceType') as string
    const fullName = formData.get('fullName') as string
    const email = formData.get('email') as string
    const phone = formData.get('phone') as string
    const companyName = formData.get('companyName') as string
    const jobTitle = formData.get('jobTitle') as string | null
    const projectDescription = formData.get('projectDescription') as string

    // Validate required fields
    if (!fullName || !email || !phone || !companyName) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Validate service type
    if (serviceType && !validServiceTypes.includes(serviceType)) {
      return NextResponse.json({ error: 'Invalid service type' }, { status: 400 })
    }

    // Build form data object for storage
    const data: Record<string, any> = {
      service_type: serviceType || 'general',
      full_name: fullName,
      email,
      phone,
      company_name: companyName,
      job_title: jobTitle,
      project_description: projectDescription,
    }

    // Add service-specific fields
    const additionalFields = [
      'instrumentType',
      'therapeuticArea',
      'studyPhase',
      'targetPopulation',
      'numberOfLanguages',
      'participantsPerLanguage',
      'interviewFormat',
      'sourceLanguage',
      'targetLanguages',
      'timeline',
      'documentType',
      'reviewerType',
      'specialtyRequired',
      'wordCount',
      'turnaround',
    ]

    additionalFields.forEach((field) => {
      const value = formData.get(field)
      if (value) {
        // Convert camelCase to snake_case for database
        const snakeCaseField = field.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`)
        data[snakeCaseField] = value
      }
    })

    // Store in database
    const { error: dbError } = await supabase.from('cethosweb_quote_submissions').insert([data])

    if (dbError) {
      console.error('Database error:', dbError)
      // Continue with email even if DB fails
    }

    // Build email content
    const emailHtml = buildEmailHtml(data)

    // Send email via Brevo
    const sendSmtpEmail = new SibApiV3Sdk.SendSmtpEmail()
    sendSmtpEmail.subject = `New ${serviceLabels[data.service_type] || data.service_type} Quote - ${data.company_name || data.full_name}`
    sendSmtpEmail.sender = { name: 'Cethos Quotes', email: 'quotes@cethos.com' }
    sendSmtpEmail.to = process.env.QUOTE_EMAIL_RECIPIENTS!.split(',').map((email) => ({
      email: email.trim(),
    }))
    sendSmtpEmail.replyTo = { email: data.email, name: data.full_name }
    sendSmtpEmail.htmlContent = emailHtml

    await brevoClient.sendTransacEmail(sendSmtpEmail)

    return NextResponse.json({ success: true, message: 'Quote request submitted successfully' })
  } catch (error) {
    console.error('Quote submission error:', error)
    return NextResponse.json({ error: 'Failed to submit quote request' }, { status: 500 })
  }
}

function buildEmailHtml(data: Record<string, any>): string {
  const formatFieldName = (key: string): string => {
    return key
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (l) => l.toUpperCase())
  }

  const rows = Object.entries(data)
    .filter(([, value]) => value != null && value !== '')
    .map(
      ([key, value]) => `
        <tr>
          <td style="padding: 8px 12px; border-bottom: 1px solid #e5e7eb; font-weight: 600; color: #374151;">
            ${formatFieldName(key)}
          </td>
          <td style="padding: 8px 12px; border-bottom: 1px solid #e5e7eb; color: #4b5563;">
            ${typeof value === 'string' && value.startsWith('[') ? JSON.parse(value).join(', ') : value}
          </td>
        </tr>
      `
    )
    .join('')

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #1f2937; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #0f2744 0%, #1e3a5f 100%); padding: 24px; border-radius: 12px 12px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 24px;">New Quote Request</h1>
        <p style="color: #9ca3af; margin: 8px 0 0 0;">${serviceLabels[data.service_type] || data.service_type}</p>
      </div>

      <div style="background: white; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px; padding: 24px;">
        <table style="width: 100%; border-collapse: collapse;">
          ${rows}
        </table>

        <div style="margin-top: 24px; padding: 16px; background: #f0fdfa; border-radius: 8px; border-left: 4px solid #0d9488;">
          <p style="margin: 0; color: #115e59; font-size: 14px;">
            <strong>Reply directly</strong> to this email to respond to ${data.full_name} at ${data.email}
          </p>
        </div>
      </div>

      <div style="text-align: center; padding: 16px; color: #9ca3af; font-size: 12px;">
        <p>Cethos Solutions Inc. | cethos.com</p>
      </div>
    </body>
    </html>
  `
}
