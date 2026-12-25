import { useState } from 'react'
import { RouteMeta } from '../components/RouteMeta'
import { SectionHeading } from '../components/SectionHeading'
import { SocialLinks } from '../components/SocialLinks'
import { validateContact } from '../lib/content'

type FormValues = {
  name: string
  email: string
  subject: string
  message: string
  website: string
}
const initialValues: FormValues = {
  name: '',
  email: '',
  subject: '',
  message: '',
  website: '',
}

export function ContactPage() {
  const deliveryEnabled = Boolean(
    import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim(),
  )
  const hasLinks = Boolean(
    import.meta.env.VITE_PUBLIC_EMAIL ||
    import.meta.env.VITE_LINKEDIN_URL ||
    import.meta.env.VITE_GITHUB_URL ||
    import.meta.env.VITE_WHATSAPP_URL,
  )
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [state, setState] = useState<'idle' | 'loading' | 'success' | 'error'>(
    'idle',
  )
  const [feedback, setFeedback] = useState('')

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateContact(values)
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      setState('idle')
      setFeedback('')
      const first = Object.keys(nextErrors)[0]
      event.currentTarget.querySelector<HTMLElement>(`[name=${first}]`)?.focus()
      return
    }
    if (values.website) return
    const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY
    if (!accessKey) {
      setState('error')
      setFeedback(
        'Contact delivery is not configured yet. Please use the public email once it is added.',
      )
      return
    }
    setErrors({})
    setState('loading')
    setFeedback('')
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: accessKey,
          name: values.name.trim(),
          email: values.email.trim(),
          subject: values.subject.trim(),
          message: values.message.trim(),
        }),
      })
      const result = (await response.json()) as {
        success?: boolean
        message?: string
      }
      if (!response.ok || !result.success)
        throw new Error(result.message || 'The message could not be sent.')
      setState('success')
      setFeedback('Message sent. Thank you for reaching out.')
      setValues(initialValues)
    } catch (error) {
      setState('error')
      setFeedback(
        error instanceof Error
          ? error.message
          : 'The message could not be sent.',
      )
    }
  }

  function update(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    if (errors[field]) setErrors((current) => ({ ...current, [field]: '' }))
  }
  return (
    <div className="page-container page-top contact-page">
      <RouteMeta
        title="Contact — Muhammad Sibtain Khan"
        description="Contact Muhammad Sibtain Khan."
      />
      <SectionHeading eyebrow="Contact" title="Let’s talk about the work." />
      <div className="contact-grid">
        <div className="contact-aside">
          <SocialLinks />
          {!deliveryEnabled && !hasLinks && (
            <p className="muted">Contact details will be available soon.</p>
          )}
        </div>
        {deliveryEnabled && (
          <form className="contact-form" onSubmit={handleSubmit} noValidate>
            <div className="honeypot" aria-hidden="true">
              <label>
                Website
                <input
                  tabIndex={-1}
                  autoComplete="off"
                  value={values.website}
                  onChange={(event) => update('website', event.target.value)}
                />
              </label>
            </div>
            <label>
              Name
              <input
                name="name"
                autoComplete="name"
                required
                value={values.name}
                onChange={(event) => update('name', event.target.value)}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'name-error' : undefined}
              />
              {errors.name && (
                <small className="error-text" id="name-error">
                  {errors.name}
                </small>
              )}
            </label>
            <label>
              Email
              <input
                type="email"
                name="email"
                autoComplete="email"
                required
                value={values.email}
                onChange={(event) => update('email', event.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'email-error' : undefined}
              />
              {errors.email && (
                <small className="error-text" id="email-error">
                  {errors.email}
                </small>
              )}
            </label>
            <label>
              Subject
              <input
                name="subject"
                required
                value={values.subject}
                onChange={(event) => update('subject', event.target.value)}
                aria-invalid={Boolean(errors.subject)}
                aria-describedby={errors.subject ? 'subject-error' : undefined}
              />
              {errors.subject && (
                <small className="error-text" id="subject-error">
                  {errors.subject}
                </small>
              )}
            </label>
            <label>
              Message
              <textarea
                rows={6}
                name="message"
                required
                value={values.message}
                onChange={(event) => update('message', event.target.value)}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? 'message-error' : undefined}
              />
              {errors.message && (
                <small className="error-text" id="message-error">
                  {errors.message}
                </small>
              )}
            </label>
            <button
              className="button button-primary"
              disabled={state === 'loading'}
              type="submit"
            >
              {state === 'loading' ? 'Sending…' : 'Send message ↗'}
            </button>
            {feedback && (
              <p
                className={
                  state === 'success'
                    ? 'form-feedback success-text'
                    : 'form-feedback error-text'
                }
                role="status"
              >
                {feedback}
              </p>
            )}
          </form>
        )}
      </div>
    </div>
  )
}
