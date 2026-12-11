export type Role = 'ADMIN' | 'HR'

export interface SessionUser {
  name: string
  email: string
  role: Role
}

/** Edit this list to match your database enum. */
export const CANDIDATE_STATUSES = [
  'NEW',
  'IN_REVIEW',
  'SHORTLISTED',
  'HIRED',
  'REJECTED',
] as const

export type CandidateStatus = (typeof CANDIDATE_STATUSES)[number]

export interface PageParams {
  page: number
  limit: number
  search: string
  status: CandidateStatus | ''
}

export interface Paginated<T> {
  items: T[]
  total: number
  page: number
  limit: number
}

export interface Candidate {
  id: string
  name: string
  email: string
  phone: string | null
  status: CandidateStatus
  hasResume: boolean
  createdAt: string
}

export interface ResumeRecord {
  id: string
  candidateName: string
  email: string
  status: CandidateStatus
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

export interface ResumeUrlResponse {
  url: string
}
