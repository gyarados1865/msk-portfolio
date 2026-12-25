import { contact } from '../data/public'

export function SocialLinks() {
  if (!contact) return null
  const links = [
    ['Gmail', `mailto:${contact.email}`],
    ['WhatsApp', contact.whatsapp && `https://wa.me/${contact.whatsapp}`],
    ['LinkedIn', contact.linkedinUrl],
    ['GitHub', contact.githubUrl],
    ['Instagram', contact.instagramUrl],
  ].filter(([, href]) => href)
  if (!contact.email.toLowerCase().endsWith('@gmail.com')) links[0][0] = 'Email'
  return (
    <ul className="social-links" aria-label="Contact links">
      {links.map(([label, href]) => (
        <li key={label}>
          <a
            href={href}
            {...(href.startsWith('mailto:')
              ? {}
              : { target: '_blank', rel: 'noreferrer' })}
          >
            {label} <span aria-hidden="true">↗</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
