export interface ConfigMetric {
  value: string | null;
  label: string;
  verified: boolean;
  todo?: string;
}

export const siteConfig = {
  companyName: 'GreenXT Solution',
  tagline: 'Powering today. Sustaining tomorrow.',
  contact: {
    phoneDisplay: '+91 98400 00000',
    phoneHref: '+919840000000',
    whatsappNumber: '919840000000',
    email: 'hello@greenxtsolution.in',
    address: 'Coimbatore, Tamil Nadu',
    openingHours: 'Mon – Sat, 9:00 AM – 6:30 PM IST',
    verified: false,
    todo: 'Replace placeholder phone, WhatsApp, email, and street address before launch',
  },
  social: {
    instagram: 'https://www.instagram.com/greenxtsolution/',
    linkedin: 'https://www.linkedin.com/company/greenxtsolution/',
    youtube: 'https://www.youtube.com/@greenxtsolution',
    facebook: 'https://www.facebook.com/greenxtsolution/',
  },
  responsePromise: 'within 4 business hours',
  offersSubsidySupport: true,
  serviceDistricts: [
    'Coimbatore',
    'Erode',
    'Tiruppur',
    'Salem',
    'Madurai',
    'Tiruchirappalli',
    'Thanjavur',
    'Chennai',
  ],
  heroHeadlines: {
    primary: 'Solar that pays you back. For farms, factories and homes across Tamil Nadu.',
    alternates: [
      'Reliable solar power for your home, farm and factory in Tamil Nadu.',
      'Cut daytime power costs with one Tamil Nadu solar team from design to subsidy.',
    ],
    subhead:
      'Design, installation and subsidy support from one local team. Get a free site assessment and a clear payback estimate.',
  },
  trustStats: {
    installedCapacity: {
      value: null,
      label: 'Installed capacity',
      verified: false,
      todo: 'TODO: Add verified MW installed across Tamil Nadu',
    } as ConfigMetric,
    projectCount: {
      value: null,
      label: 'Projects commissioned',
      verified: false,
      todo: 'TODO: Add verified completed installation count',
    } as ConfigMetric,
    yearsInBusiness: {
      value: null,
      label: 'Years in Tamil Nadu',
      verified: false,
      todo: 'TODO: Add verified years in operation',
    } as ConfigMetric,
    warrantyTerm: {
      value: '25 yrs',
      label: 'Module performance warranty (OEM)',
      verified: true,
    } as ConfigMetric,
  },
  pumpRange: {
    minHp: 3,
    maxHp: 10,
    borewellSupported: true,
    openWellSupported: true,
    verified: true,
  },
  industrial: {
    largestRooftopKw: null as number | null,
    verified: false,
    todo: 'TODO: Add largest commissioned kW rooftop project',
  },
  warranty: {
    modulePerformance: '25-year linear output warranty (as per OEM terms)',
    inverter: '5 to 10-year manufacturer warranty (by model)',
    workmanship: '5-year GreenXT installation workmanship support',
    serviceResponseTime: 'On-site technical response within 48 business hours',
    monitoring: 'Mobile & web app generation tracking included on grid-tied & hybrid systems',
  },
  maintenanceNote:
    'Panel cleaning every 2–3 weeks with plain water and an annual electrical inspection keep output steady.',
  paymentOptions:
    'Milestone-based payment schedule (booking, material delivery, commissioning) plus bank loan assistance.',
  typicalTotalDuration: '3 to 6 weeks depending on DISCOM approval',
  leadThresholds: {
    hotBillRupees: 8000,
    hotPumpHp: 7.5,
    hotIndustryBillBand: 'above_5_lakh',
  },
} as const;
