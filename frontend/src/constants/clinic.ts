export const CLINIC = {
  name: 'MaxoDent Dental Care Clinic',
  doctor: 'Dr. Md S T Khan',
  whatsappNumber: '918791785177',
  whatsappDisplay: '+91 87917 85177',
  address: {
    line1: 'Apoorva Hospital And Research Centre Pvt Ltd',
    line2: 'Ballia - Bansdih Rd, Jalalpur Chak, UP',
  },
  // Used for both the embed iframe and the directions deeplink
  mapsQuery: 'Apoorva Hospital And Research Centre Pvt Ltd Ballia',
  hours: {
    // 0 = Sunday ... 6 = Saturday. Times in 24h local.
    weekday: { open: '10:00', close: '17:00' },
    sundayLabel: 'Emergency Only',
    weekdayLabel: 'Mon – Sat · 10:00 AM – 5:00 PM',
  },
};

// The doctor consults at two locations on a fixed daily rhythm:
// Apoorva Hospital during the day (Mon–Sat), Baheri Clinic every evening.
export type ClinicKey = 'main' | 'baheri';

export const CLINICS = {
  main: {
    key: 'main' as const,
    name: 'Apoorva Hospital',
    fullName: 'Main Clinic · Apoorva Hospital',
    hoursLabel: 'Mon – Sat · 10 AM – 5 PM',
    mapsDestination: 'Apoorva Hospital And Research Centre Pvt Ltd Ballia',
  },
  baheri: {
    key: 'baheri' as const,
    name: 'Baheri Clinic',
    fullName: 'Baheri Clinic',
    hoursLabel: 'Daily · 5 PM – 9 PM',
    mapsDestination: '25.757378,84.143394',
  },
};

export const whatsappLink = (prefilledText?: string) => {
  const base = `https://wa.me/${CLINIC.whatsappNumber}`;
  return prefilledText ? `${base}?text=${encodeURIComponent(prefilledText)}` : base;
};

export const mapsDirectionsLink = (clinic: ClinicKey = 'main') =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(CLINICS[clinic].mapsDestination)}`;

export interface ClinicStatus {
  state: 'open' | 'closed' | 'emergency';
  note: string;
}

/**
 * Live per-clinic status based on the visitor's local time.
 * Main (Apoorva Hospital): Mon–Sat 10:00–17:00, Sunday emergency-only.
 * Baheri Clinic: daily 17:00–21:00.
 * `active` is the clinic currently seeing patients (null outside hours).
 */
export const getClinicsStatus = (now: Date = new Date()) => {
  const day = now.getDay(); // 0 = Sunday
  const m = now.getHours() * 60 + now.getMinutes();

  const MAIN_OPEN = 10 * 60, MAIN_CLOSE = 17 * 60;
  const BAHERI_OPEN = 17 * 60, BAHERI_CLOSE = 21 * 60;

  const mainOpen = day !== 0 && m >= MAIN_OPEN && m < MAIN_CLOSE;
  const baheriOpen = m >= BAHERI_OPEN && m < BAHERI_CLOSE;

  const main: ClinicStatus = mainOpen
    ? { state: 'open', note: 'Open · until 5 PM' }
    : day === 0
      ? { state: 'emergency', note: 'Sun · Emergency only' }
      : { state: 'closed', note: CLINICS.main.hoursLabel };

  const baheri: ClinicStatus = baheriOpen
    ? { state: 'open', note: 'Open · until 9 PM' }
    : { state: 'closed', note: CLINICS.baheri.hoursLabel };

  const active: ClinicKey | null = mainOpen ? 'main' : baheriOpen ? 'baheri' : null;

  return { main, baheri, active };
};
