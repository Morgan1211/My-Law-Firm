import type { AdminOverview, Appointment, BlockedSlot, ConsultationMode, Inquiry } from '../types';

const TOKEN_KEY = 'mlf_admin_token';

export function getAdminToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAdminToken(token: string | null) {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // Session storage may be unavailable.
  }
}

function adminFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAdminToken();
  return fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  }).then(async (res) => {
    if (res.status === 401) {
      setAdminToken(null);
      throw new Error('Your admin session has expired. Please sign in again.');
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Request failed. Please try again.');
    return data as T;
  });
}

export const adminApi = {
  login: async (password: string): Promise<{ token: string; demoMode: boolean }> => {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Sign in failed.');
    return data;
  },
  config: (): Promise<{ demoMode: boolean; demoPassword: string | null }> =>
    fetch('/api/admin/config').then((r) => r.json()),
  session: () => adminFetch<{ ok: boolean; demoMode: boolean }>('/api/admin/session'),
  overview: () => adminFetch<AdminOverview>('/api/admin/overview'),
  appointments: () => adminFetch<{ appointments: Appointment[] }>('/api/admin/appointments'),
  updateAppointment: (
    reference: string,
    body: { status?: 'confirmed' | 'cancelled'; notes?: string; date?: string; time?: string; mode?: ConsultationMode; lawyerId?: string }
  ) => adminFetch<{ appointment: Appointment }>(`/api/admin/appointments/${encodeURIComponent(reference)}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  }),
  inquiries: () => adminFetch<{ inquiries: Inquiry[] }>('/api/admin/inquiries'),
  updateInquiry: (reference: string, read: boolean) =>
    adminFetch<{ inquiry: Inquiry }>(`/api/admin/inquiries/${encodeURIComponent(reference)}`, {
      method: 'PATCH',
      body: JSON.stringify({ read }),
    }),
  deleteInquiry: (reference: string) =>
    adminFetch<{ ok: boolean }>(`/api/admin/inquiries/${encodeURIComponent(reference)}`, { method: 'DELETE' }),
  blocks: () => adminFetch<{ blocks: BlockedSlot[] }>('/api/admin/blocks'),
  createBlock: (body: { lawyerId: string; date: string; time: string; reason: string }) =>
    adminFetch<{ block: BlockedSlot }>('/api/admin/blocks', { method: 'POST', body: JSON.stringify(body) }),
  deleteBlock: (id: string) =>
    adminFetch<{ ok: boolean }>(`/api/admin/blocks/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  exportCsv: async () => {
    const token = getAdminToken();
    const res = await fetch('/api/admin/export', {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) {
      if (res.status === 401) {
        setAdminToken(null);
        throw new Error('Your admin session has expired. Please sign in again.');
      }
      throw new Error('Could not export appointments.');
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `my-law-firm-appointments-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },
};
