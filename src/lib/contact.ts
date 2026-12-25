export type Message = {
  name: string
  email: string
  organization: string
  subject: string
  message: string
}

/** Opens a ready-to-send draft in the visitor's own Gmail account. */
export function gmailDraft(to: string, values: Message) {
  const body = [
    values.message.trim(),
    '',
    values.name.trim(),
    values.organization.trim(),
    values.email.trim(),
  ]
    .filter((line, index) => line || index === 1)
    .join('\n')
  const query = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to,
    su: values.subject.trim(),
    body,
  })
  return 'https://mail.google.com/mail/?' + query
}
