export type Verification = {
  verified: boolean
  source?: string
}

export type Profile = Verification & {
  name: string
  headline: string
  intro: string
  location: string
  education: string
  semester: string
  bio: string
  interests: string[]
  goals: string[]
  currentLearning: string[]
  cvUrl?: string
  photo?: string
}

export type SkillCategory =
  | 'Frontend'
  | 'Backend'
  | 'Mobile'
  | 'Databases'
  | 'Languages'
  | 'Tools'
  | 'APIs and Integrations'

export type Skill = Verification & {
  id: string
  name: string
  category: SkillCategory
  /** Place on the home page. Pinned skills come first, then the newest. */
  homeOrder?: number
  level?: 'Learning' | 'Familiar' | 'Working Knowledge' | 'Proficient'
}

export type Project = Verification & {
  id: string
  slug: string
  name: string
  category: 'Academic' | 'Personal' | 'Industrial Training' | 'Final Year'
  status: 'In progress' | 'Completed' | 'Archived'
  summary: string
  overview: string
  problem: string
  solution: string
  features: string[]
  stack: string[]
  contribution: string
  screenshots: string[]
  startDate?: string
  endDate?: string
  contributors?: string[]
  associatedWith?: string
  githubUrl?: string
  liveUrl?: string
  /** Shown on the home page before newer projects. */
  pinned?: boolean
}

export type Contact = {
  email: string
  whatsapp: string
  linkedinUrl: string
  githubUrl: string
  instagramUrl: string
  location: string
  formKey: string
}

export type Experience = Verification & {
  id: string
  slug: string
  organization: string
  role: string
  type: string
  location: string
  startDate: string
  endDate?: string
  responsibilities: string[]
  achievements: string[]
  technologies: string[]
  logo?: string
  locationType?: string
  highlights?: string
  photos?: string[]
}

export type Certification = Verification & {
  id: string
  slug: string
  title: string
  issuer: 'Microsoft' | 'Anthropic' | 'Google' | 'Other'
  completionDate: string
  expiry?: string
  certificateImage?: string
  badge?: string
  credentialId?: string
  verificationCode?: string
  verificationUrl?: string
  skills: string[]
}
