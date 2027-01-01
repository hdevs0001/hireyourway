export type Role = 'ADMIN' | 'HR'

export interface SessionUser {
  name: string
  email: string
  role: Role
}

/** Mirrors CandidateStatusEnum in prisma/schema.prisma. */
export const CANDIDATE_STATUSES = [
  'UNEVALUATED',
  'INTERVIEWING',
  'PLACED',
  'REJECTED',
] as const

export type CandidateStatus = (typeof CANDIDATE_STATUSES)[number]

export interface PageParams {
  page: number
  limit: number
  search: string
  status: CandidateStatus | ''
  widgetId?: string
}

export interface Paginated<T> {
  items: T[]
  total: number
  page: number
  limit: number
}

/** One row per application: a person who applied twice appears twice. */
export interface Candidate {
  /** Application id. The resume endpoint expects this one. */
  id: string
  candidateId: string
  name: string
  email: string
  phone: string | null
  status: CandidateStatus
  hasResume: boolean
  widgetId: string
  widgetName: string | null
  jobId: string
  jobTitle: string
  appliedAt: string
}

export interface WidgetFilterOption {
  id: string
  widgetName: string | null
  isActive: boolean
}

export interface ResumeRecord {
  id: string
  candidateName: string
  email: string
  status: CandidateStatus
  widgetName: string | null
  jobTitle: string
  /** Null for uploads made before filenames were stored. */
  fileName: string | null
  uploadedAt: string
}

export interface OverviewStat {
  value: number
  /** Percentage change. Only render when the API returns it. */
  trend?: number
}

export interface RecentCandidate {
  id: string
  name: string
  email: string
  status: CandidateStatus
  createdAt: string
}

export type ActivityType =
  | 'CANDIDATE_ADDED'
  | 'HR_ACCOUNT_CREATED'
  | 'STATUS_CHANGED'

export interface ActivityEvent {
  id: string
  type: ActivityType
  message: string
  createdAt: string
}

export interface StatusBreakdownItem {
  status: CandidateStatus
  count: number
}

export interface OverviewResponse {
  stats: {
    totalJobs: OverviewStat
    totalCandidates: OverviewStat
    totalResumes: OverviewStat
    activeHrMembers: OverviewStat
  }
  recentCandidates: RecentCandidate[]
  recentActivity: ActivityEvent[]
  statusBreakdown: StatusBreakdownItem[]
}

export interface HrMember {
  id: string
  name: string
  email: string
  role: 'HR'
  active: boolean
  createdAt: string
}

export interface CreateHrMemberPayload {
  name: string
  email: string
  password: string
}

export interface Company {
  name: string
  email: string
  address: string
}

export type UpdateCompanyPayload = Partial<Company>

export interface JobRecord {
  id: string
  title: string
  description: string
  /** Internal Widget.id. The three widget fields are null when unassigned. */
  widgetId: string | null
  widgetName: string | null
  widgetIsActive: boolean | null
  isActive: boolean
  applicationCount: number
  createdAt: string
  updatedAt: string
}

export interface CreateJobPayload {
  title: string
  description: string
  widgetId: string
}

export type UpdateJobPayload = Partial<CreateJobPayload & { isActive: boolean }>

export interface ResumeUrlResponse {
  url: string
}

export interface WidgetRecord {
  id: string
  widgetId: string
  widgetName: string | null
  allowedDomains: string[]
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface CreateWidgetPayload {
  widgetName: string
}

export interface UpdateWidgetPayload {
  widgetName?: string
  isActive?: boolean
  allowedDomains?: string[]
  /** The stored list the edit started from, to detect concurrent changes. */
  expectedDomains?: string[]
}
