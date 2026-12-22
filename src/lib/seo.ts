export function setPageMeta(
  title: string,
  description: string,
  noindex = false,
): void {
  document.title = title
  const descriptionTag = document.querySelector('meta[name="description"]')
  descriptionTag?.setAttribute('content', description)
  document
    .querySelector('meta[property="og:title"]')
    ?.setAttribute('content', title)
  document
    .querySelector('meta[property="og:description"]')
    ?.setAttribute('content', description)
  const canonical = document.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  )
  if (canonical) {
    canonical.href = new URL(
      window.location.pathname,
      new URL(canonical.href).origin,
    ).href
    document
      .querySelector('meta[property="og:url"]')
      ?.setAttribute('content', canonical.href)
  }
  let robots = document.querySelector('meta[name="robots"]')
  if (noindex && !robots) {
    robots = document.createElement('meta')
    robots.setAttribute('name', 'robots')
    document.head.appendChild(robots)
  }
  if (robots)
    robots.setAttribute(
      'content',
      noindex ? 'noindex,nofollow' : 'index,follow',
    )
}
