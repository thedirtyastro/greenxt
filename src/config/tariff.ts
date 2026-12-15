export interface TariffSlab {
  upToUnits: number; // cumulative monthly equivalent units
  ratePerUnit: number;
}

export const tariffConfig = {
  source: 'TANGEDCO domestic tariff structure & Deccan Herald (100 free domestic units)',
  asOf: 'October 2025',
  verified: false,
  confirmationNote:
    'Tamil Nadu tariff slabs and 100 free domestic units are modeled for estimate purposes only; exact savings are confirmed at your site visit.',
  assumptions: {
    unitsPerKwPerMonth: 120,
    isYieldAssumption: true,
    yieldNote: '120 units/kW/month assumed until site shading and orientation are measured.',
    sqftPerKw: 100,
    freeUnitsPerMonth: 50, // 100 free units per bi-monthly billing cycle = 50/month equivalent
    biMonthlyFreeUnits: 100,
    gridOutageBufferPercent: 0.9,
  },
  // Monthly-equivalent progressive domestic slabs (derived from bi-monthly 100 free units baseline)
  domesticSlabsMonthly: [
    { upToUnits: 50, ratePerUnit: 0 },
    { upToUnits: 100, ratePerUnit: 2.35 },
    { upToUnits: 200, ratePerUnit: 4.7 },
    { upToUnits: 250, ratePerUnit: 6.3 },
    { upToUnits: 300, ratePerUnit: 8.4 },
    { upToUnits: 400, ratePerUnit: 9.45 },
    { upToUnits: 500, ratePerUnit: 10.5 },
    { upToUnits: Infinity, ratePerUnit: 11.55 },
  ] as TariffSlab[],
} as const;
