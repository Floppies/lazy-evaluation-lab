
import type {
  CaptureCategory,
  CommandResponse,
  CreateSessionRequest,
  ResultMode,
  SessionProjection,
} from './types'

function errorMessage(detail: unknown): string {
  if (typeof detail === 'string') {
    return detail
  }

  if (detail && typeof detail === 'object') {
    if (
      'message' in detail &&
      typeof detail.message === 'string'
    ) {
      return detail.message
    }
  }

  if (Array.isArray(detail)) {
    const messages = detail
      .filter(
        (item): item is { msg: string } =>
          item !== null &&
          typeof item === 'object' &&
          'msg' in item &&
          typeof item.msg === 'string',
      )
      .map(item => item.msg)

    if (messages.length > 0) {
      return messages.join('; ')
    }
  }

  return 'API request failed'
}

export class ApiError extends Error {
  readonly status: number
  readonly detail: unknown

  constructor(status: number, detail: unknown) {
    super(errorMessage(detail))
    this.name = 'ApiError'
    this.status = status
    this.detail = detail
  }

  get code(): string | null {
    if (
      this.detail &&
      typeof this.detail === 'object' &&
      'code' in this.detail &&
      typeof this.detail.code === 'string'
    ) {
      return this.detail.code
    }

    return null
  }
}

async function request<T>(
  path: string,
  method: 'GET' | 'POST' = 'GET',
  body?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const hasBody = body !== undefined

  const response = await fetch(`/api${path}`, {
    method,
    signal,
    headers: hasBody
      ? { 'Content-Type': 'application/json' }
      : undefined,
    body: hasBody ? JSON.stringify(body) : undefined,
  })

  const text = await response.text()

  let data: unknown

  try {
    data = JSON.parse(text)
  } catch {
    if (!response.ok) {
      throw new ApiError(
        response.status,
        text || `HTTP ${response.status}`,
      )
    }

    throw new Error(
      `API returned invalid JSON (HTTP ${response.status})`,
    )
  }

  if (!response.ok) {
    const detail =
      data !== null &&
      typeof data === 'object' &&
      'detail' in data
        ? data.detail
        : data

    throw new ApiError(response.status, detail)
  }

  return data as T
}

function sessionPath(sessionId: string): string {
  return `/sessions/${encodeURIComponent(sessionId)}`
}

export const sessionApi = {
  health(signal?: AbortSignal) {
    return request<{ status: string }>('/health', 'GET', undefined, signal)
  },

  createSession(payload: CreateSessionRequest) {
    return request<SessionProjection>(
      '/sessions',
      'POST',
      payload,
    )
  },

  getSession(sessionId: string) {
    return request<SessionProjection>(sessionPath(sessionId))
  },

  stepSession(sessionId: string) {
    return request<CommandResponse>(
      `${sessionPath(sessionId)}/step`,
      'POST',
    )
  },

  runSession(sessionId: string, maxSteps = 100) {
    return request<CommandResponse>(
      `${sessionPath(sessionId)}/run`,
      'POST',
      { max_steps: maxSteps },
    )
  },

  pauseSession(sessionId: string) {
    return request<CommandResponse>(
      `${sessionPath(sessionId)}/pause`,
      'POST',
    )
  },

  resetSession(sessionId: string) {
    return request<CommandResponse>(
      `${sessionPath(sessionId)}/reset`,
      'POST',
    )
  },

  selectResultMode(
    sessionId: string,
    mode: ResultMode,
  ) {
    return request<CommandResponse>(
      `${sessionPath(sessionId)}/result-mode`,
      'POST',
      { mode },
    )
  },

  selectHistory(
    sessionId: string,
    transitionIndex: number,
  ) {
    return request<CommandResponse>(
      `${sessionPath(sessionId)}/history/select`,
      'POST',
      { transition_index: transitionIndex },
    )
  },

  followLiveHead(sessionId: string) {
    return request<CommandResponse>(
      `${sessionPath(sessionId)}/history/live`,
      'POST',
    )
  },

  updateCaptureFilters(
    sessionId: string,
    categories: CaptureCategory[],
  ) {
    return request<CommandResponse>(
      `${sessionPath(sessionId)}/capture-filters`,
      'POST',
      { categories },
    )
  },
}
