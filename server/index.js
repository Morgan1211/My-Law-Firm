import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { FIRM, LAWYERS, PRACTICE_AREAS, getAreaById, getLawyerById } from '../shared/firm.js';
import { readStore, writeStore } from './store.js';
import {
  TIME_RE,
  getMonthAvailability,
  getSlots,
  isValidDateString,
  isWorkingDate,
  slotInPast,
} from './availability.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '64kb' }));

// Permit the Arena live-preview origin and local Vite dev server.
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MODES = new Set(['video', 'office', 'phone']);

function makeReference() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const store = readStore();
  for (let attempt = 0; attempt < 20; attempt++) {
    let suffix = '';
    const bytes = crypto.randomBytes(4);
    for (const b of bytes) suffix += chars[b % chars.length];
    const reference = `MLF-${datePart}-${suffix}`;
    if (!store.appointments.some((a) => a.reference === reference)) return reference;
  }
  return `MLF-${datePart}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

function publicAppointment(a) {
  const { ...rest } = a;
  return rest;
}

function validateContact(body) {
  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  const phone = String(body.phone || '').trim();
  const subject = String(body.subject || 'General enquiry').trim();
  const message = String(body.message || '').trim();

  if (name.length < 2) return { error: 'Please enter your full name.' };
  if (!EMAIL_RE.test(email)) return { error: 'Please enter a valid email address.' };
  if (message.length < 10) return { error: 'Please tell us a little more about your enquiry.' };
  return { data: { name, email, phone, subject: subject.slice(0, 120), message: message.slice(0, 3000) } };
}

function resolveBooking(body, excludeReference = null) {
  const areaId = String(body.areaId || '').trim();
  const requestedLawyer = String(body.lawyerId || 'any').trim();
  const date = String(body.date || '').trim();
  const time = String(body.time || '').trim();
  const mode = String(body.mode || 'video').trim();
  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  const phone = String(body.phone || '').trim();
  const summary = String(body.summary || '').trim();
  const language = String(body.language || 'English').trim();

  const area = getAreaById(areaId);
  if (!area) return { error: 'Please choose a practice area.' };
  if (requestedLawyer !== 'any' && !getLawyerById(requestedLawyer)) {
    return { error: 'Please choose a valid lawyer.' };
  }
  if (!isWorkingDate(date)) return { error: 'Please choose a weekday appointment date.' };
  if (!TIME_RE.test(time)) return { error: 'Please choose a valid appointment time.' };
  if (!MODES.has(mode)) return { error: 'Please choose a consultation format.' };
  if (name.length < 2) return { error: 'Please enter your full name.' };
  if (!EMAIL_RE.test(email)) return { error: 'Please enter a valid email address.' };
  if (phone.replace(/\D/g, '').length < 7) return { error: 'Please enter a valid phone number.' };
  if (summary.length > 2000) return { error: 'Please keep your matter summary under 2,000 characters.' };

  const store = readStore();
  const slots = getSlots({
    date,
    lawyerId: requestedLawyer,
    areaId,
    appointments: store.appointments,
    excludeReference,
  });
  const slot = slots.find((s) => s.time === time);
  if (!slot || !slot.available || !slot.lawyerId) {
    return { error: 'That time is no longer available. Please select another slot.' };
  }
  if (slotInPast(date, time)) {
    return { error: 'Appointments must be booked at least 30 minutes in advance.' };
  }

  const lawyer = getLawyerById(slot.lawyerId);
  return {
    data: {
      areaId: area.id,
      areaTitle: area.title,
      lawyerId: lawyer.id,
      lawyerName: lawyer.name,
      lawyerTitle: lawyer.title,
      date,
      time,
      duration: FIRM.consultationDuration,
      mode,
      name,
      email,
      phone,
      summary,
      language,
    },
  };
}

// ---------- Catalog ----------
app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'my-law-firm' }));
app.get('/api/firm', (_req, res) => res.json(FIRM));
app.get('/api/practice-areas', (_req, res) => res.json(PRACTICE_AREAS));
app.get('/api/lawyers', (_req, res) => res.json(LAWYERS));

// ---------- Availability ----------
app.get('/api/availability', (req, res) => {
  const { date, month, lawyerId, areaId } = req.query;
  const appointments = readStore().appointments;

  if (month) {
    const result = getMonthAvailability({
      month: String(month),
      lawyerId: lawyerId ? String(lawyerId) : 'any',
      areaId: areaId ? String(areaId) : null,
      appointments,
    });
    if (!result) return res.status(400).json({ error: 'Invalid month format (expected YYYY-MM).' });
    return res.json(result);
  }

  if (!date || !isValidDateString(String(date))) {
    return res.status(400).json({ error: 'Provide a valid date (YYYY-MM-DD) or month (YYYY-MM).' });
  }

  const slots = getSlots({
    date: String(date),
    lawyerId: lawyerId ? String(lawyerId) : 'any',
    areaId: areaId ? String(areaId) : null,
    appointments,
  });
  return res.json({ date: String(date), slots });
});

// ---------- Appointments ----------
app.post('/api/appointments', (req, res) => {
  const result = resolveBooking(req.body || {});
  if (result.error) return res.status(400).json({ error: result.error });

  const store = readStore();
  const appointment = {
    reference: makeReference(),
    ...result.data,
    status: 'confirmed',
    createdAt: new Date().toISOString(),
  };
  store.appointments.push(appointment);
  writeStore(store);
  return res.status(201).json({ appointment: publicAppointment(appointment) });
});

app.get('/api/appointments/:reference', (req, res) => {
  const reference = String(req.params.reference).trim().toUpperCase();
  const email = String(req.query.email || '').trim().toLowerCase();
  if (!email) return res.status(400).json({ error: 'Email address is required to view a booking.' });

  const appointment = readStore().appointments.find(
    (a) => a.reference.toUpperCase() === reference && a.email.toLowerCase() === email
  );
  if (!appointment) {
    return res.status(404).json({ error: 'No booking found with that reference and email address.' });
  }
  return res.json({ appointment: publicAppointment(appointment) });
});

app.patch('/api/appointments/:reference', (req, res) => {
  const reference = String(req.params.reference).trim().toUpperCase();
  const body = req.body || {};
  const email = String(body.email || '').trim().toLowerCase();
  const action = String(body.action || '').trim();

  const store = readStore();
  const index = store.appointments.findIndex(
    (a) => a.reference.toUpperCase() === reference && a.email.toLowerCase() === email
  );
  if (index === -1) {
    return res.status(404).json({ error: 'No booking found with that reference and email address.' });
  }
  const existing = store.appointments[index];

  if (action === 'cancel') {
    if (existing.status === 'cancelled') {
      return res.json({ appointment: publicAppointment(existing), message: 'This booking is already cancelled.' });
    }
    store.appointments[index] = {
      ...existing,
      status: 'cancelled',
      updatedAt: new Date().toISOString(),
    };
    writeStore(store);
    return res.json({ appointment: publicAppointment(store.appointments[index]) });
  }

  if (action === 'reschedule') {
    if (existing.status === 'cancelled') {
      return res.status(400).json({ error: 'Cancelled bookings cannot be rescheduled. Please make a new booking.' });
    }
    const result = resolveBooking(
      {
        ...existing,
        lawyerId: String(body.lawyerId || existing.lawyerId),
        date: body.date ?? existing.date,
        time: body.time ?? existing.time,
        mode: body.mode ?? existing.mode,
      },
      existing.reference
    );
    if (result.error) return res.status(400).json({ error: result.error });

    store.appointments[index] = {
      ...existing,
      ...result.data,
      lawyerId: result.data.lawyerId === 'any' ? existing.lawyerId : result.data.lawyerId,
      updatedAt: new Date().toISOString(),
    };
    // Ensure the lawyer name/title stays in sync if reassigned.
    const lawyer = getLawyerById(store.appointments[index].lawyerId);
    store.appointments[index].lawyerName = lawyer.name;
    store.appointments[index].lawyerTitle = lawyer.title;
    writeStore(store);
    return res.json({ appointment: publicAppointment(store.appointments[index]) });
  }

  return res.status(400).json({ error: 'Unsupported action.' });
});

// ---------- Contact enquiries ----------
app.post('/api/contact', (req, res) => {
  const result = validateContact(req.body || {});
  if (result.error) return res.status(400).json({ error: result.error });

  const store = readStore();
  const inquiry = {
    reference: `ENQ-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    ...result.data,
    createdAt: new Date().toISOString(),
  };
  store.inquiries.push(inquiry);
  writeStore(store);
  return res.status(201).json({ ok: true, reference: inquiry.reference });
});

// ---------- Static frontend ----------
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir, { index: false }));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    return res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Something went wrong. Please try again shortly.' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`My Law Firm platform running on http://0.0.0.0:${PORT}`);
});
