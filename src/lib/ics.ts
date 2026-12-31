import { FIRM } from '../../shared/firm.js';
import type { Appointment } from '../types';

function escapeICS(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

function toICSDateTime(date: string, time: string): string {
  return `${date.replace(/-/g, '')}T${time.replace(':', '')}00`;
}

function addMinutes(date: string, time: string, minutes: number): string {
  const [y, m, d] = date.split('-').map(Number);
  const [h, min] = time.split(':').map(Number);
  const dt = new Date(y, m - 1, d, h, min + minutes);
  return (
    `${dt.getFullYear()}${String(dt.getMonth() + 1).padStart(2, '0')}${String(dt.getDate()).padStart(2, '0')}` +
    `T${String(dt.getHours()).padStart(2, '0')}${String(dt.getMinutes()).padStart(2, '0')}00`
  );
}

export function downloadAppointmentICS(appointment: Appointment) {
  const location =
    appointment.mode === 'office'
      ? FIRM.address
      : appointment.mode === 'phone'
        ? `Phone consultation — ${FIRM.phone}`
        : 'Secure video consultation (link sent by email)';

  const description = [
    `Reference: ${appointment.reference}`,
    `Counsel: ${appointment.lawyerName} (${appointment.lawyerTitle})`,
    `Practice area: ${appointment.areaTitle}`,
    `Format: ${appointment.mode === 'office' ? 'In-office' : appointment.mode === 'phone' ? 'Phone' : 'Video'}`,
    'Complimentary 30-minute initial consultation.',
    '',
    'Questions? Call us on ' + FIRM.phone + ' or email ' + FIRM.email + '.',
    '',
    'This appointment is subject to confirmation by My Law Firm. Information shared is confidential.',
  ].join('\n');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//My Law Firm//Consultation Booking//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${appointment.reference}@mylawfirm.com.gh`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
    `DTSTART:${toICSDateTime(appointment.date, appointment.time)}`,
    `DTEND:${addMinutes(appointment.date, appointment.time, appointment.duration || 30)}`,
    `SUMMARY:${escapeICS(`My Law Firm Consultation — ${appointment.areaTitle}`)}`,
    `DESCRIPTION:${escapeICS(description)}`,
    `LOCATION:${escapeICS(location)}`,
    `ORGANIZER;CN=${escapeICS(FIRM.name)}:mailto:${FIRM.email}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${appointment.reference}.ics`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
