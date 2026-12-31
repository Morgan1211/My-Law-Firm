export type ConsultationMode = 'video' | 'office' | 'phone';
export type AppointmentStatus = 'confirmed' | 'cancelled';

export interface PracticeArea {
  id: string;
  title: string;
  icon: string;
  short: string;
  details: string[];
}

export interface Lawyer {
  id: string;
  name: string;
  title: string;
  credentials: string;
  experience: number;
  matters: string;
  rating: string;
  image: string;
  areas: string[];
  languages: string[];
  bio: string;
  highlight: string;
}

export interface Slot {
  time: string;
  available: boolean;
  lawyerId?: string;
  lawyerName?: string;
}

export interface Appointment {
  reference: string;
  areaId: string;
  areaTitle: string;
  lawyerId: string;
  lawyerName: string;
  lawyerTitle: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  duration: number;
  mode: ConsultationMode;
  name: string;
  email: string;
  phone: string;
  summary: string;
  language: string;
  status: AppointmentStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateAppointmentInput {
  areaId: string;
  lawyerId: string;
  date: string;
  time: string;
  mode: ConsultationMode;
  name: string;
  email: string;
  phone: string;
  summary: string;
  language: string;
}

export interface MonthlyAvailability {
  month: string;
  days: Record<string, { total: number; available: number }>;
}
