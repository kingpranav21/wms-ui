const API_BASE = (typeof __API_BASE_URL__ !== 'undefined' ? __API_BASE_URL__ : '').replace(/\/$/, '')

export type Role = 'admin' | 'auditor' | 'technician'

export interface User {
  id: number
  username: string
  role: Role
  is_active: boolean
  date_joined?: string
}

export interface Pallet {
  id: number
  pallet_number: string
  barcode: string
  product_name: string
  quantity: number
  location_code: string | null
  loaded_at: string
  unloaded_at: string | null
}

export interface Location {
  code: string
  kind: 'transfer' | 'storage'
  column: string
  row: number
  occupied: boolean
  pallet: Pallet | null
}

export interface WarehouseResponse {
  locations: Location[]
  columns: string[]
  rows: number[]
}

export interface Shuttle {
  identifier: string
  status: string
  battery_percent: number
}

export interface OccupancySnapshot {
  date: string
  occupied_count: number
  free_count: number
}

export interface DashboardStats {
  occupied: number
  free: number
  total_storage: number
  history: OccupancySnapshot[]
  pallets: Pallet[]
}

export class ApiError extends Error {
  status: number
  body: unknown

  constructor(status: number, body: unknown) {
    const detail =
      typeof body === 'object' && body && 'detail' in body
        ? String((body as { detail: unknown }).detail)
        : `Request failed (${status})`
    super(detail)
    this.status = status
    this.body = body
  }
}

function authHeaders(): HeadersInit {
  const token = localStorage.getItem('access_token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...authHeaders(),
    ...(options.headers || {}),
  }
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })
  let body: unknown = null
  const text = await res.text()
  if (text) {
    try {
      body = JSON.parse(text)
    } catch {
      body = text
    }
  }
  if (!res.ok) {
    throw new ApiError(res.status, body)
  }
  return body as T
}

export const api = {
  login: (username: string, password: string) =>
    request<{ access: string; refresh: string }>('/api/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  me: () => request<User>('/api/auth/me/'),

  warehouse: () => request<WarehouseResponse>('/api/warehouse/'),

  location: (code: string) => request<Location>(`/api/locations/${code}/`),

  load: (payload: {
    pallet_number: string
    barcode: string
    product_name: string
    quantity: number
    destination: string
  }) =>
    request<{ detail: string; pallet: Pallet }>('/api/operations/load/', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  unload: (location: string) =>
    request<{ detail: string; pallet: Pallet }>('/api/operations/unload/', {
      method: 'POST',
      body: JSON.stringify({ location }),
    }),

  shuttle: () => request<Shuttle>('/api/shuttle/'),

  dashboard: () => request<DashboardStats>('/api/dashboard/stats/'),

  users: () => request<User[]>('/api/users/'),

  createUser: (payload: {
    username: string
    password: string
    role: Role
    is_active?: boolean
  }) =>
    request<User>('/api/users/', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateUser: (
    id: number,
    payload: Partial<{ username: string; password: string; role: Role; is_active: boolean }>,
  ) =>
    request<User>(`/api/users/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  removeUser: (id: number) =>
    request<{ detail: string }>(`/api/users/${id}/`, { method: 'DELETE' }),
}

export function getApiBase(): string {
  return API_BASE
}
