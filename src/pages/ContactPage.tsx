import { useState } from 'react'
import { RouteMeta } from '../components/RouteMeta'
import { SectionHeading } from '../components/SectionHeading'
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
        body: JSON.stringify({ access_key: accessKey, ...values }),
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
          <div className="contact-links">
            {import.meta.env.VITE_PUBLIC_EMAIL && (
              <a href={`mailto:${import.meta.env.VITE_PUBLIC_EMAIL}`}>
                Email ↗
              </a>
            )}
            {import.meta.env.VITE_LINKEDIN_URL && (
              <a
                href={import.meta.env.VITE_LINKEDIN_URL}
                target="_blank"
                rel="noreferrer"
              >
                LinkedIn ↗
              </a>
            )}
            {import.meta.env.VITE_GITHUB_URL && (
              <a
                href={import.meta.env.VITE_GITHUB_URL}
                target="_blank"
                rel="noreferrer"
              >
                GitHub ↗
              </a>
            )}
            {import.meta.env.VITE_WHATSAPP_URL && (
              <a
                href={import.meta.env.VITE_WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp ↗
              </a>
            )}
            {!deliveryEnabled &&
              !import.meta.env.VITE_WHATSAPP_URL &&
              !import.meta.env.VITE_PUBLIC_EMAIL &&
              !import.meta.env.VITE_LINKEDIN_URL &&
              !import.meta.env.VITE_GITHUB_URL && (
                <span className="muted">
                  Contact details will be available soon.
                </span>
              )}
          </div>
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
                value={values.name}
                onChange={(event) => update('name', event.target.value)}
                aria-invalid={Boolean(errors.name)}
              />
              {errors.name && (
                <small className="error-text">{errors.name}</small>
              )}
            </label>
            <label>
              Email
              <input
                type="email"
                value={values.email}
                onChange={(event) => update('email', event.target.value)}
                aria-invalid={Boolean(errors.email)}
              />
              {errors.email && (
                <small className="error-text">{errors.email}</small>
              )}
            </label>
            <label>
              Subject
              <input
                value={values.subject}
                onChange={(event) => update('subject', event.target.value)}
                aria-invalid={Boolean(errors.subject)}
              />
              {errors.subject && (
                <small className="error-text">{errors.subject}</small>
              )}
            </label>
            <label>
              Message
              <textarea
                rows={6}
                value={values.message}
                onChange={(event) => update('message', event.target.value)}
                aria-invalid={Boolean(errors.message)}
              />
              {errors.message && (
                <small className="error-text">{errors.message}</small>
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
