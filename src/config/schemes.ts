export interface SchemeEntry {
  id: string;
  name: string;
  segment: 'home' | 'farm' | 'industry';
  source: string;
  asOf: string;
  verified: boolean;
  summary: string;
}

export const schemesConfig = {
  pmSuryaGhar: {
    id: 'pm-surya-ghar',
    name: 'PM Surya Ghar: Muft Bijli Yojana',
    segment: 'home' as const,
    source: 'PM Surya Ghar: Muft Bijli Yojana factsheet, Press Information Bureau',
    asOf: 'August 2024',
    verified: true,
    slabs: {
      kw1: 30000,
      kw2: 60000,
      kw3AndAbove: 78000,
      perKwFirstTwo: 30000,
      thirdKwRate: 18000,
      maxSubsidy: 78000,
    },
    loan: {
      interestRatePercent: 7,
      maxSystemKw: 3,
      collateralFree: true,
      note: 'Collateral-free loans at around 7% interest for residential systems up to 3 kW (subject to lending bank terms).',
    },
    eligibility: [
      'Indian citizen residing in India',
      'Owns an independent house with a roof suitable for solar panels',
      'Holds an active domestic electricity connection',
      'Has not previously availed another central solar subsidy',
    ],
    portalSteps: [
      {
        step: 1,
        title: 'Register on national portal',
        detail: 'Submit electricity consumer number and DISCOM details on pmsuryaghar.gov.in.',
        greenxtHandles: true,
      },
      {
        step: 2,
        title: 'DISCOM technical feasibility',
        detail: 'Local utility reviews sanctioned load and roof readiness.',
        greenxtHandles: true,
      },
      {
        step: 3,
        title: 'Installation by registered vendor',
        detail: 'GreenXT installs compliant DCR modules and inverter.',
        greenxtHandles: true,
      },
      {
        step: 4,
        title: 'Net meter & site inspection',
        detail: 'DISCOM installs bi-directional meter and issues commissioning certificate.',
        greenxtHandles: true,
      },
      {
        step: 5,
        title: 'Subsidy credited to bank',
        detail: 'Direct benefit transfer to the homeowner’s linked bank account after inspection.',
        greenxtHandles: false,
      },
    ],
    summary:
      'Up to ₹78,000 central subsidy for eligible grid-connected residential rooftop systems (₹30,000 for 1 kW, ₹60,000 for 2 kW, ₹78,000 for 3 kW and above).',
  },
  pmKusum: {
    id: 'pm-kusum',
    name: 'PM-KUSUM Solar Agricultural Pumps',
    segment: 'farm' as const,
    source: 'PIB Chennai release (current Tamil Nadu share unconfirmed)',
    asOf: '17 July 2020',
    verified: false,
    guidanceNote: 'Subsidy guidance available. Ask us.',
    unverifiedNote:
      'Check current rules with TEDA or the Tamil Nadu Agricultural Engineering Department before applying; state-level allocations and farmer share change periodically.',
  },
  industryRules: {
    id: 'industry-commercial',
    name: 'Commercial & Industrial Rooftop Policy',
    segment: 'industry' as const,
    source: 'TNERC / TANGEDCO Tariff & Net-Feed-In Orders',
    asOf: 'Pending verification',
    verified: false,
    note: 'The PM Surya Ghar household subsidy does not apply to commercial or industrial connections. Net-metering, gross-metering, and open-access rules are checked against current state orders during your feasibility study.',
  },
  disclaimer:
    'Scheme terms are set by the government and can change. We confirm current terms with you before you apply.',
} as const;
