import { useEffect, useState } from 'react'
import { Portrait } from '../components/Portrait'
import { RouteMeta } from '../components/RouteMeta'
import { SectionHeading } from '../components/SectionHeading'
import { contact } from '../data/public'
import { gmailDraft, type Message } from '../lib/contact'
import { contactLimits, validateContact } from '../lib/content'
import { followPointer, resetPointer } from '../lib/motion'

const initialValues = {
  name: '',
  email: '',
  organization: '',
  subject: '',
  message: '',
  website: '',
}
type FormValues = Message & { website: string }

const questions: {
  name: keyof Message
  label: string
  placeholder: string
  type?: string
  optional?: boolean
}[] = [
  { name: 'name', label: 'What’s your name?', placeholder: 'Your full name' },
  {
    name: 'email',
    label: 'What’s your email?',
    placeholder: 'you@example.com',
    type: 'email',
  },
  {
    name: 'organization',
    label: 'Name of your organization?',
    placeholder: 'Company or university',
    optional: true,
  },
  {
    name: 'subject',
    label: 'What is this about?',
    placeholder: 'Internship, project, collaboration…',
  },
  { name: 'message', label: 'Your message', placeholder: 'Tell me more…' },
]

/** Pakistan time. Empty until the browser takes over, so the HTML matches. */
function useLocalTime() {
  const [time, setTime] = useState('')
  useEffect(() => {
    const update = () =>
      setTime(
        new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Karachi',
          hour: '2-digit',
          minute: '2-digit',
        }).format(new Date()),
      )
    update()
    const timer = window.setInterval(update, 15000)
    return () => window.clearInterval(timer)
  }, [])
  return time
}

export function ContactPage() {
  const accessKey =
    contact?.formKey || import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim()
  const time = useLocalTime()
  const [values, setValues] = useState<FormValues>(initialValues)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [state, setState] = useState<'idle' | 'loading' | 'success' | 'error'>(
    'idle',
  )
  const [feedback, setFeedback] = useState('')
  const [draft, setDraft] = useState('')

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
    setErrors({})
    if (!accessKey) {
      if (!contact) return
      const link = gmailDraft(contact.email, values)
      window.open(link, '_blank', 'noopener')
      setDraft(link)
      return
    }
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
          organization: values.organization.trim(),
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
    setDraft('')
    if (errors[field]) setErrors((current) => ({ ...current, [field]: '' }))
  }
  const links = contact
    ? [
        ['LinkedIn', contact.linkedinUrl],
        ['GitHub', contact.githubUrl],
        ['Instagram', contact.instagramUrl],
      ].filter(([, href]) => href)
    : []
  return (
    <div className="page-container page-top contact-page">
      <RouteMeta
        title="Contact — Muhammad Sibtain Khan"
        description="Contact Muhammad Sibtain Khan."
      />
      <div className="contact-grid">
        <div
          className="contact-aside"
          onPointerMove={followPointer}
          onPointerLeave={resetPointer}
        >
          <SectionHeading
            eyebrow="Contact"
            title="Let’s talk about the work."
          />
          {contact ? (
            <>
              <div className="contact-facts">
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
                {contact.location && (
                  <p>
                    {contact.location}
                    {time && ` · ${time} GMT+5`}
                  </p>
                )}
              </div>
              {(contact.whatsapp || links.length > 0) && (
                <div className="button-row">
                  {contact.whatsapp && (
                    <a
                      className="button button-quiet"
                      href={`https://wa.me/${contact.whatsapp}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Message on WhatsApp
                    </a>
                  )}
                  {links.map(([label, href]) => (
                    <a
                      className="button button-quiet"
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {label}
                    </a>
                  ))}
                </div>
              )}
            </>
          ) : (
            !accessKey && (
              <p className="muted">Contact details will be available soon.</p>
            )
          )}
          <Portrait />
        </div>
        {(accessKey || contact) && (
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
            {questions.map((question, index) => {
              const { name, label, placeholder, type, optional } = question
              const error = errors[name]
              const shared = {
                id: name,
                name,
                placeholder,
                maxLength: contactLimits[name],
                required: !optional,
                value: values[name],
                'aria-invalid': Boolean(error),
                'aria-describedby': error ? `${name}-error` : undefined,
                onChange: (
                  event: React.ChangeEvent<
                    HTMLInputElement | HTMLTextAreaElement
                  >,
                ) => update(name, event.target.value),
              }
              return (
                <div className="question" key={name}>
                  <label htmlFor={name}>
                    <span aria-hidden="true">0{index + 1}</span>
                    {label}
                    {optional && <small> Optional</small>}
                  </label>
                  {name === 'message' ? (
                    <textarea rows={3} {...shared} />
                  ) : (
                    <input
                      type={type ?? 'text'}
                      autoComplete={name === 'subject' ? 'off' : name}
                      {...shared}
                    />
                  )}
                  {error && (
                    <small className="error-text" id={`${name}-error`}>
                      {error}
                    </small>
                  )}
                </div>
              )
            })}
            <button
              className="button button-primary"
              disabled={state === 'loading'}
              type="submit"
            >
              {state === 'loading'
                ? 'Sending…'
                : accessKey
                  ? 'Send message'
                  : 'Continue in Gmail'}
            </button>
            <div role="status">
              {draft && (
                <p className="form-feedback">
                  Your message is ready in Gmail. Press Send there to deliver
                  it. If Gmail did not open,{' '}
                  <a href={draft} target="_blank" rel="noreferrer">
                    open it here
                  </a>
                  .
                </p>
              )}
              {feedback && (
                <p
                  className={
                    state === 'success'
                      ? 'form-feedback success-text'
                      : 'form-feedback error-text'
                  }
                >
                  {feedback}
                </p>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
