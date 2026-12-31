import type { Lawyer, PracticeArea } from '../src/types';

export const FIRM: {
  name: string;
  tagline: string;
  phone: string;
  phoneHref: string;
  email: string;
  address: string;
  accraAddress: string;
  hours: string;
  consultationDuration: number;
  consultationFee: string;
};

export const PRACTICE_AREAS: PracticeArea[];
export const GENERAL_AREA: PracticeArea;
export const LAWYERS: Lawyer[];
export const TESTIMONIALS: {
  quote: string;
  name: string;
  role: string;
  area: string;
  initials: string;
}[];
export const FAQS: { q: string; a: string }[];
export const STATS: { value: string; label: string }[];
export const BASE_SLOTS: string[];
export const WORKING_DAYS: number[];

export function isFirmCommitment(lawyerId: string, date: string, time: string): boolean;
export function getAreaById(id: string): PracticeArea | null;
export function getLawyerById(id: string): Lawyer | null;
export function getEligibleLawyers(lawyerId: string, areaId: string): Lawyer[];
