import {
  BASE_SLOTS,
  WORKING_DAYS,
  getEligibleLawyers,
  isFirmCommitment,
} from '../shared/firm.js';
import { appointmentKey } from './store.js';

export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function isValidDateString(date) {
  if (!DATE_RE.test(date)) return false;
  const [y, m, d] = date.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function isWorkingDate(date) {
  if (!isValidDateString(date)) return false;
  const [y, m, d] = date.split('-').map(Number);
  const day = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return WORKING_DAYS.includes(day);
}

export function slotInPast(date, time) {
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  if (date > today) return false;
  if (date < today) return true;
  const [h, m] = time.split(':').map(Number);
  const slotStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), h, m));
  return slotStart.getTime() <= now.getTime() + 30 * 60 * 1000;
}

export function bookedKeys(appointments, excludeReference = null) {
  return new Set(
    appointments
      .filter((a) => a.status === 'confirmed' && a.reference !== excludeReference)
      .map(appointmentKey)
  );
}

export function blockedKeys(blocks = []) {
  return new Set(blocks.map((b) => `${b.lawyerId}|${b.date}|${b.time}`));
}

export function getSlots({ date, lawyerId, areaId, appointments, blocks = [], excludeReference = null }) {
  const booked = bookedKeys(appointments, excludeReference);
  const blocked = blockedKeys(blocks);
  const lawyers = getEligibleLawyers(lawyerId || 'any', areaId || null);
  const working = isWorkingDate(date) && date >= todayISO();

  return BASE_SLOTS.map((time) => {
    if (!working || slotInPast(date, time)) {
      return { time, available: false };
    }
    for (const lawyer of lawyers) {
      const key = `${lawyer.id}|${date}|${time}`;
      if (!booked.has(key) && !blocked.has(key) && !isFirmCommitment(lawyer.id, date, time)) {
        return { time, available: true, lawyerId: lawyer.id, lawyerName: lawyer.name };
      }
    }
    return { time, available: false };
  });
}

export function getMonthAvailability({ month, lawyerId, areaId, appointments, blocks = [] }) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return null;
  const [year, mon] = month.split('-').map(Number);
  const daysInMonth = new Date(Date.UTC(year, mon, 0)).getUTCDate();
  const today = todayISO();
  const days = {};

  for (let d = 1; d <= daysInMonth; d++) {
    const date = `${month}-${String(d).padStart(2, '0')}`;
    if (!isWorkingDate(date) || date < today) continue;
    const slots = getSlots({ date, lawyerId, areaId, appointments, blocks });
    days[date] = {
      total: BASE_SLOTS.length,
      available: slots.filter((s) => s.available).length,
    };
  }
  return { month, days };
}
