declare global {
  interface Window {
    dataLayer: any[]
    gtag: (...args: any[]) => void
  }
}

export function trackQuoteSubmission(serviceType: string, formLocation: string) {
  // GTM dataLayer push
  if (typeof window !== 'undefined') {
    window.dataLayer = window.dataLayer || []
    window.dataLayer.push({
      event: 'quote_submitted',
      service_type: serviceType,
      form_location: formLocation,
    })
  }
}

export function trackConversion(conversionId: string, conversionLabel: string, value?: number) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', 'conversion', {
      send_to: `${conversionId}/${conversionLabel}`,
      value: value || 0,
      currency: 'CAD',
    })
  }
}

export function trackPageView(pagePath: string, pageTitle: string) {
  if (typeof window !== 'undefined') {
    window.dataLayer = window.dataLayer || []
    window.dataLayer.push({
      event: 'page_view',
      page_path: pagePath,
      page_title: pageTitle,
    })
  }
}

export function trackFormStart(formName: string, formLocation: string) {
  if (typeof window !== 'undefined') {
    window.dataLayer = window.dataLayer || []
    window.dataLayer.push({
      event: 'form_start',
      form_name: formName,
      form_location: formLocation,
    })
  }
}
