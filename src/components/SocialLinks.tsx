const env = import.meta.env

export function SocialLinks() {
  const links = [
    ['Email', env.VITE_PUBLIC_EMAIL && `mailto:${env.VITE_PUBLIC_EMAIL}`],
    ['LinkedIn', env.VITE_LINKEDIN_URL],
    ['GitHub', env.VITE_GITHUB_URL],
    ['WhatsApp', env.VITE_WHATSAPP_URL],
  ].filter((link): link is [string, string] => Boolean(link[1]))
  if (!links.length) return null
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
