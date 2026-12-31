import type {
  Appointment,
  ConsultationMode,
  CreateAppointmentInput,
  MonthlyAvailability,
  Slot,
} from '../types';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
    ...options,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'We could not complete that request. Please try again.');
  }
  return data as T;
}

export function getDayAvailability(params: {
  date: string;
  lawyerId?: string;
  areaId?: string;
}): Promise<{ date: string; slots: Slot[] }> {
  const q = new URLSearchParams({ date: params.date });
  if (params.lawyerId) q.set('lawyerId', params.lawyerId);
  if (params.areaId) q.set('areaId', params.areaId);
  return request(`/api/availability?${q}`);
}

export function getMonthAvailability(params: {
  month: string;
  lawyerId?: string;
  areaId?: string;
}): Promise<MonthlyAvailability> {
  const q = new URLSearchParams({ month: params.month });
  if (params.lawyerId) q.set('lawyerId', params.lawyerId);
  if (params.areaId) q.set('areaId', params.areaId);
  return request(`/api/availability?${q}`);
}

export function createAppointment(input: CreateAppointmentInput): Promise<{ appointment: Appointment }> {
  return request('/api/appointments', { method: 'POST', body: JSON.stringify(input) });
}

export function getAppointment(reference: string, email: string): Promise<{ appointment: Appointment }> {
  const q = new URLSearchParams({ email });
  return request(`/api/appointments/${encodeURIComponent(reference)}?${q}`);
}

export function patchAppointment(
  reference: string,
  body: { email: string; action: 'cancel' | 'reschedule'; date?: string; time?: string; mode?: ConsultationMode; lawyerId?: string }
): Promise<{ appointment: Appointment; message?: string }> {
  return request(`/api/appointments/${encodeURIComponent(reference)}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function sendContact(input: {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}): Promise<{ ok: boolean; reference: string }> {
  return request('/api/contact', { method: 'POST', body: JSON.stringify(input) });
}
