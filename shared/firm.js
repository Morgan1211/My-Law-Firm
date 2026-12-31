// Shared firm catalog and scheduling rules used by both the web client and API server.

export const FIRM = {
  name: 'My Law Firm',
  tagline: 'Counsel, Clarity & Confidence',
  phone: '+233 32 204 1188',
  phoneHref: '+233322041188',
  email: 'hello@mylawfirm.com.gh',
  address: '12 Independence Drive, Adum, Kumasi, Ashanti Region, Ghana',
  accraAddress: '4th Floor, Ridge Tower, Accra',
  hours: 'Monday – Friday, 8:30 am – 5:30 pm · Saturday by appointment',
  consultationDuration: 30,
  consultationFee: 'Complimentary',
};

export const PRACTICE_AREAS = [
  {
    id: 'corporate',
    title: 'Corporate & Commercial',
    icon: 'Briefcase',
    short: 'Company formation, contracts, mergers and commercial advisory for growing businesses.',
    details: [
      'Business incorporation & governance',
      'Commercial contracts & negotiations',
      'Mergers, acquisitions & joint ventures',
      'Regulatory & investment compliance',
    ],
  },
  {
    id: 'litigation',
    title: 'Litigation & Disputes',
    icon: 'Scale',
    short: 'Assertive representation in civil and criminal matters before Ghanaian courts.',
    details: [
      'Civil & commercial litigation',
      'Criminal defence & prosecution',
      'Arbitration & mediation',
      'Appeals & enforcement of judgments',
    ],
  },
  {
    id: 'property',
    title: 'Real Estate & Property',
    icon: 'Building2',
    short: 'Secure title, conveyancing, leases and land dispute resolution across Ghana.',
    details: [
      'Title searches & land due diligence',
      'Conveyancing & title registration',
      'Commercial & residential leases',
      'Boundary & ownership disputes',
    ],
  },
  {
    id: 'family',
    title: 'Family & Matrimonial',
    icon: 'Users',
    short: 'Discreet, compassionate guidance through marriage, divorce, custody and inheritance.',
    details: [
      'Divorce & separation',
      'Child custody & maintenance',
      'Matrimonial property settlement',
      'Adoption & family documentation',
    ],
  },
  {
    id: 'employment',
    title: 'Employment & Labour',
    icon: 'UserCheck',
    short: 'Fair, practical advice for employers and employees on workplace rights and contracts.',
    details: [
      'Employment & service contracts',
      'Wrongful dismissal & severance',
      'Workplace policies & handbooks',
      'Labour commission disputes',
    ],
  },
  {
    id: 'probate',
    title: 'Wills, Trusts & Probate',
    icon: 'ScrollText',
    short: 'Protect your legacy with carefully drafted wills, trusts and estate administration.',
    details: [
      'Will drafting & review',
      'Letters of administration & probate',
      'Estate planning & trusts',
      'Guardianship & inheritance advice',
    ],
  },
  {
    id: 'ip',
    title: 'Intellectual Property',
    icon: 'Lightbulb',
    short: 'Register, protect and enforce your brand, inventions and creative work.',
    details: [
      'Trademark & copyright registration',
      'Patent & industrial design filing',
      'Licensing & IP commercialisation',
      'Infringement & anti-counterfeiting',
    ],
  },
  {
    id: 'tax',
    title: 'Tax & Regulatory',
    icon: 'Landmark',
    short: 'Strategic tax planning and compliance with GRA and sector regulators.',
    details: [
      'Corporate & personal tax advisory',
      'GRA audits & objections',
      'VAT, NHIL & payroll compliance',
      'Sector licensing & permits',
    ],
  },
];

export const GENERAL_AREA = {
  id: 'general',
  title: 'General Consultation',
  icon: 'HelpCircle',
  short: 'Not sure which area applies? Start with a conversation and we will point you in the right direction.',
  details: [],
};

export const LAWYERS = [
  {
    id: 'kwame-asante',
    name: 'Kwame Asante-Boateng',
    title: 'Managing Partner',
    credentials: 'LL.B (Hons), LL.M (Corporate Law)',
    experience: 22,
    matters: '340+',
    rating: '4.9',
    image: '/images/lawyer-1.jpg',
    areas: ['corporate', 'property', 'tax'],
    languages: ['English', 'Twi'],
    bio: 'Kwame leads the firm’s corporate and transactional practice, advising Ghanaian and international businesses on high-value deals, governance and investment structuring.',
    highlight: 'Chartered Institute of Taxation (CIT) · Ghana Bar Association',
  },
  {
    id: 'akosua-mensah',
    name: 'Akosua Mensah',
    title: 'Senior Partner',
    credentials: 'LL.B (Hons), LL.M (Commercial Law)',
    experience: 16,
    matters: '260+',
    rating: '4.9',
    image: '/images/lawyer-2.jpg',
    areas: ['corporate', 'employment', 'ip', 'tax'],
    languages: ['English', 'Twi', 'French'],
    bio: 'Akosua specialises in commercial agreements, workplace law and brand protection, helping organisations scale with clear, commercially minded legal advice.',
    highlight: 'Accredited Mediator · Ghana Bar Association',
  },
  {
    id: 'kofi-owusu',
    name: 'Kofi Owusu-Agyeman',
    title: 'Partner, Dispute Resolution',
    credentials: 'LL.B (Hons), B.L.',
    experience: 12,
    matters: '190+',
    rating: '4.8',
    image: '/images/lawyer-3.jpg',
    areas: ['litigation', 'employment', 'property'],
    languages: ['English', 'Twi', 'Ewe'],
    bio: 'Kofi appears regularly before the High Court and Court of Appeal, combining thorough case preparation with calm, decisive advocacy in complex disputes.',
    highlight: 'Member, Ghana Bar Association · Arbitrator',
  },
  {
    id: 'abena-darko',
    name: 'Abena Serwaa Darko',
    title: 'Senior Associate',
    credentials: 'LL.B (Hons), LL.M (Private Law)',
    experience: 14,
    matters: '220+',
    rating: '5.0',
    image: '/images/lawyer-4.jpg',
    areas: ['family', 'property', 'probate', 'litigation'],
    languages: ['English', 'Twi', 'Asante Twi'],
    bio: 'Abena guides individuals and families through sensitive personal matters with dignity and discretion, from conveyancing and probate to matrimonial proceedings.',
    highlight: 'Family Law & Probate Specialist · Ghana Bar Association',
  },
];

export const TESTIMONIALS = [
  {
    quote:
      'They took the time to understand our business before advising us. The incorporation and shareholder agreement were handled with remarkable precision and speed.',
    name: 'Nana Adjei',
    role: 'Founder, Adjei Agro Ventures',
    area: 'Corporate & Commercial',
    initials: 'NA',
  },
  {
    quote:
      'I was facing a difficult land dispute and felt completely overwhelmed. Kwame and his team explained every step clearly and secured a favourable settlement without prolonging the case.',
    name: 'Grace Owusu',
    role: 'Property Owner, Kumasi',
    area: 'Real Estate & Property',
    initials: 'GO',
  },
  {
    quote:
      'Booking an initial consultation online took two minutes, and Abena treated my family matter with such warmth and professionalism. I finally had a clear plan.',
    name: 'Daniel Boateng',
    role: 'Private Client',
    area: 'Family & Probate',
    initials: 'DB',
  },
];

export const FAQS = [
  {
    q: 'What happens during the initial consultation?',
    a: 'You will meet with one of our lawyers for 30 minutes — in person, by video, or by phone. We listen to your situation, outline the legal options available, explain likely timelines and costs, and answer your questions. There is no obligation to instruct us afterwards.',
  },
  {
    q: 'Is the initial consultation really free?',
    a: 'Yes. Your first 30-minute consultation is complimentary for all prospective clients. If you decide to engage us, we provide a written engagement letter with a transparent fee proposal before any work begins.',
  },
  {
    q: 'How do I reschedule or cancel my appointment?',
    a: 'Use the “Manage Booking” link in the header with your booking reference and email address. You can reschedule to another available slot or cancel at any time, free of charge. We ask for at least 2 hours’ notice where possible.',
  },
  {
    q: 'Can I book a lawyer for a specific practice area?',
    a: 'Absolutely. Choose your practice area in the booking form and we will show only the lawyers who specialise in that field. You may also select the first available counsel and we will match you with the right lawyer.',
  },
  {
    q: 'Is what I share with my lawyer confidential?',
    a: 'Yes. Everything you discuss with our lawyers is protected by legal professional privilege and our strict confidentiality policy, including the information you submit in the booking form.',
  },
  {
    q: 'Do you offer remote consultations?',
    a: 'Yes. We offer secure video consultations and phone appointments for clients across Ghana and the diaspora, as well as in-person meetings at our Kumasi office (and Accra by arrangement).',
  },
];

export const STATS = [
  { value: '22+', label: 'Years of combined experience' },
  { value: '1,000+', label: 'Matters successfully handled' },
  { value: '8', label: 'Dedicated practice areas' },
  { value: '98%', label: 'Client satisfaction rating' },
];

// 30-minute appointment slots, Monday to Friday, with a midday break.
export const BASE_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '13:30',
  '14:00',
  '14:30',
  '15:00',
  '15:30',
  '16:00',
];

export const WORKING_DAYS = [1, 2, 3, 4, 5]; // Mon–Fri

// Deterministic "existing commitments" (court appearances, meetings) so the
// live calendar reflects a realistic working schedule without fake client data.
export function isFirmCommitment(lawyerId, date, time) {
  const lawyerIdx = LAWYERS.findIndex((l) => l.id === lawyerId);
  const seed = `${lawyerId}|${date}|${time}`;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const value = Math.abs(hash);
  const rate = lawyerIdx === 0 ? 34 : 24; // senior partner has a busier diary
  return value % 100 < rate;
}

export function getAreaById(id) {
  if (id === 'general') return GENERAL_AREA;
  return PRACTICE_AREAS.find((a) => a.id === id) || null;
}

export function getLawyerById(id) {
  return LAWYERS.find((l) => l.id === id) || null;
}

export function getEligibleLawyers(lawyerId, areaId) {
  return LAWYERS.filter(
    (l) =>
      (lawyerId && lawyerId !== 'any' ? l.id === lawyerId : true) &&
      (areaId && areaId !== 'general' ? l.areas.includes(areaId) : true)
  );
}
