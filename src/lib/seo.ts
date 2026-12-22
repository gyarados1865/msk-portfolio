export function setPageMeta(
  title: string,
  description: string,
  noindex = false,
): void {
  document.title = title
  const descriptionTag = document.querySelector('meta[name="description"]')
  descriptionTag?.setAttribute('content', description)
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
