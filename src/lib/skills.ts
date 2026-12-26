import { skillFields, type Kind, type Row } from './rows'

const known: Record<string, string[]> = {
  frontend:
    'React,Next.js,Vue,Nuxt,Angular,Svelte,HTML,HTML5,CSS,CSS3,Sass,SCSS,Tailwind,Tailwind CSS,Bootstrap,Material UI,MUI,shadcn/ui,Redux,Zustand,jQuery,Vite,Framer Motion,Three.js,Blazor'.split(
      ',',
    ),
  backend:
    'Node.js,Express,NestJS,Fastify,Django,Flask,FastAPI,Laravel,Spring,Spring Boot,ASP.NET,ASP.NET Core,.NET,.NET Core,Entity Framework,Ruby on Rails,Socket.IO,Prisma,Mongoose,JWT'.split(
      ',',
    ),
  mobile:
    'React Native,Expo,Flutter,Android,iOS,SwiftUI,Jetpack Compose,Ionic,Xamarin,.NET MAUI'.split(
      ',',
    ),
  databases:
    'SQL Server,MS SQL,MySQL,PostgreSQL,Postgres,MongoDB,SQLite,Redis,Firebase,Firestore,Supabase,Oracle,MariaDB,DynamoDB,Neon'.split(
      ',',
    ),
  languages:
    'JavaScript,TypeScript,Python,Java,C,C++,C#,Go,Rust,PHP,Ruby,Kotlin,Swift,Dart,SQL,R,Bash,Assembly,MATLAB,Scala'.split(
      ',',
    ),
  apis: 'REST,REST API,REST APIs,RESTful API,RESTful APIs,GraphQL,gRPC,WebSockets,Stripe,Twilio,OpenAI API,Claude API,Gemini API,Google Maps API,OAuth,Webhooks'.split(
    ',',
  ),
}

/** Treats "Node.js" and "node", or "Prisma ORM" and "Prisma", as the same. */
const same = (name: string) => {
  const plain = name.toLowerCase().replace(/[\s._-]/g, '')
  return plain.replace(/(js|orm|apis?)$/, '') || plain
}
const groupOf = new Map(
  Object.entries(known).flatMap(([field, names]) =>
    names.map((name) => [same(name), field] as const),
  ),
)
const texts = (value: unknown) =>
  Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : []

/** Every skill name in a Skills record, without repeats. */
export const skillNames = (payload: Record<string, unknown> = {}) => [
  ...new Set(skillFields.flatMap(([name]) => texts(payload[name]))),
]

/** Skills in the order they were added, newest first. */
export function newestSkills(
  previous: Record<string, unknown> | undefined,
  next: Record<string, unknown>,
) {
  const before = skillNames(previous)
  const now = skillNames(next)
  // Nothing is newer than the rest when the list is first filled in.
  const added = before.length
    ? now.filter((name) => !before.includes(name)).reverse()
    : []
  const known = texts(previous?.newest).filter(
    (name) => now.includes(name) && !added.includes(name),
  )
  return [...added, ...known]
}

/**
 * The Skills record with the skills of a saved role or project added.
 * Returns nothing if there is nothing to add. Drafts are left out, because
 * their facts are not confirmed yet. Unfamiliar skills go under Tools.
 */
export function addSkills(
  kind: Kind,
  payload: Record<string, unknown>,
  current: Pick<Row, 'payload'> | null,
) {
  const field = { experience: 'technologies', project: 'stack' }[kind as string]
  if (!field || payload.verified !== true) return
  const next: Record<string, unknown> = { ...current?.payload }
  const have = new Set(
    skillFields.flatMap(([name]) => texts(next[name]).map(same)),
  )
  const added: string[] = []
  for (const skill of texts(payload[field]).map((item) => item.trim())) {
    if (!skill || have.has(same(skill))) continue
    have.add(same(skill))
    const group = groupOf.get(same(skill)) ?? 'tools'
    next[group] = [...texts(next[group]), skill]
    added.push(skill)
  }
  if (!added.length) return
  next.newest = newestSkills(current?.payload, next)
  return { payload: next, added }
}

export type Answer<T> = PromiseLike<{
  data: T
  error: { message: string } | null
}>

/** Reads the newest Skills record, adds what is missing and saves it. */
export async function syncSkills(
  saved: Row,
  store: {
    load: () => Answer<unknown>
    save: (id: string | undefined, record: object) => Answer<unknown>
  },
): Promise<{ row?: Row; note: string }> {
  const kind = saved.kind as Kind
  const done = 'Saved. Publish to update the website.'
  // Skips the request when there is nothing that could be added.
  if (!addSkills(kind, saved.payload, null)) return { note: done }
  const failed = {
    note: 'Saved, but its skills could not be added to Skills. Save it again to retry.',
  }
  try {
    const found = await store.load()
    if (found.error) return failed
    const current = found.data as Row | null
    const change = addSkills(kind, saved.payload, current)
    if (!change) return { note: done }
    const result = await store.save(
      current?.id,
      current
        ? { payload: change.payload }
        : {
            kind: 'skills',
            slug: 'skills',
            payload: { ...change.payload, verified: true },
            is_published: true,
          },
    )
    if (result.error || !result.data) return failed
    return {
      row: result.data as Row,
      note: `Saved. Added to Skills: ${change.added.join(', ')}. Publish to update the website.`,
    }
  } catch {
    return failed
  }
}
