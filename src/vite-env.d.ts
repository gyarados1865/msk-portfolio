/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SITE_URL?: string
  readonly VITE_PUBLIC_EMAIL?: string
  readonly VITE_LINKEDIN_URL?: string
  readonly VITE_GITHUB_URL?: string
  readonly VITE_WHATSAPP_URL?: string
  readonly VITE_WEB3FORMS_ACCESS_KEY?: string
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_ANON_KEY?: string
  readonly VITE_SUPABASE_OWNER_ID?: string
  readonly VITE_VERCEL_PUBLISH_ENDPOINT?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
