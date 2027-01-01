import type {
  Candidate,
  Company,
  CreateHrMemberPayload,
  CreateJobPayload,
  CreateWidgetPayload,
  HrMember,
  JobRecord,
  OverviewResponse,
  PageParams,
  Paginated,
  ResumeRecord,
  ResumeUrlResponse,
  UpdateCompanyPayload,
  UpdateJobPayload,
  UpdateWidgetPayload,
  WidgetFilterOption,
  WidgetRecord,
} from '@/types/dashboard'

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request<T>(
  path: string,
  init?: RequestInit & { signal?: AbortSignal },
): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  })

  // The session ended or HR access was revoked: leave the dashboard.
  // A full load is intended, to drop all client state.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  if (response.status === 401) window.location.assign('/login')

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`
    try {
      const body: unknown = await response.json()
      if (
        typeof body === 'object' &&
        body !== null &&
        'message' in body &&
        typeof body.message === 'string'
      ) {
        message = body.message
      }
    } catch {
      // Body was not JSON; keep the default message.
    }
    throw new ApiError(message, response.status)
  }

  return (await response.json()) as T
}

function toQuery(params: PageParams): string {
  const query = new URLSearchParams()
  query.set('page', String(params.page))
  query.set('limit', String(params.limit))
  if (params.search) query.set('search', params.search)
  if (params.status) query.set('status', params.status)
  if (params.widgetId) query.set('widgetId', params.widgetId)
  return query.toString()
}

export function getOverview(signal?: AbortSignal): Promise<OverviewResponse> {
  return request<OverviewResponse>('/api/dashboard/overview', { signal })
}

export function getCandidates(
  params: PageParams,
  signal?: AbortSignal,
): Promise<Paginated<Candidate>> {
  return request<Paginated<Candidate>>(
    `/api/dashboard/candidates?${toQuery(params)}`,
    { signal },
  )
}

export function getCandidateFilters(
  signal?: AbortSignal,
): Promise<{ widgets: WidgetFilterOption[] }> {
  return request<{ widgets: WidgetFilterOption[] }>(
    '/api/dashboard/candidates/filters',
    { signal, cache: 'no-store' },
  )
}

export function getResumes(
  params: PageParams,
  signal?: AbortSignal,
): Promise<Paginated<ResumeRecord>> {
  return request<Paginated<ResumeRecord>>(
    `/api/dashboard/resumes?${toQuery(params)}`,
    { signal },
  )
}

/** Returns a short-lived signed download link for an application's resume. */
export function getResumeUrl(id: string): Promise<ResumeUrlResponse> {
  return request<ResumeUrlResponse>(
    `/api/dashboard/resumes/${encodeURIComponent(id)}/url`,
  )
}

export function getHrMembers(signal?: AbortSignal): Promise<HrMember[]> {
  return request<HrMember[]>('/api/dashboard/hr-team', { signal })
}

export function createHrMember(
  payload: CreateHrMemberPayload,
): Promise<HrMember> {
  return request<HrMember>('/api/dashboard/hr-team', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function setHrMemberActive(
  id: string,
  active: boolean,
): Promise<HrMember> {
  return request<HrMember>(
    `/api/dashboard/hr-team/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ active }),
    },
  )
}

export function getCompany(signal?: AbortSignal): Promise<Company> {
  return request<Company>('/api/dashboard/company', { signal })
}

export function updateCompany(payload: UpdateCompanyPayload): Promise<Company> {
  return request<Company>('/api/dashboard/company', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export function getJobs(signal?: AbortSignal): Promise<{ jobs: JobRecord[] }> {
  return request<{ jobs: JobRecord[] }>('/api/dashboard/jobs', {
    signal,
    cache: 'no-store',
  })
}

export function createJob(payload: CreateJobPayload): Promise<JobRecord> {
  return request<JobRecord>('/api/dashboard/jobs', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateJob(
  id: string,
  payload: UpdateJobPayload,
): Promise<JobRecord> {
  return request<JobRecord>(`/api/dashboard/jobs/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export function setJobActive(id: string, isActive: boolean): Promise<JobRecord> {
  return updateJob(id, { isActive })
}

export function getWidgets(
  signal?: AbortSignal,
): Promise<{ widgets: WidgetRecord[] }> {
  return request<{ widgets: WidgetRecord[] }>('/api/dashboard/widgets', {
    signal,
    cache: 'no-store',
  })
}

export function createWidget(
  payload: CreateWidgetPayload,
): Promise<WidgetRecord> {
  return request<WidgetRecord>('/api/dashboard/widgets', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateWidget(
  id: string,
  payload: UpdateWidgetPayload,
): Promise<WidgetRecord> {
  return request<WidgetRecord>(
    `/api/dashboard/widgets/${encodeURIComponent(id)}`,
    { method: 'PATCH', body: JSON.stringify(payload) },
  )
}

export function setWidgetActive(
  id: string,
  isActive: boolean,
): Promise<WidgetRecord> {
  return updateWidget(id, { isActive })
}
