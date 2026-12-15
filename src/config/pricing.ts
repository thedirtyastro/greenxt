export interface PriceBand {
  minKw: number;
  maxKw: number;
  minPerKw: number;
  maxPerKw: number;
  label: string;
}

export const pricingConfig = {
  verified: false,
  note: 'Indicative turnkey ranges before subsidy; final price depends on roof height, structure type, and module/inverter selection.',
  homeOnGridPerKw: [
    { minKw: 1, maxKw: 2, minPerKw: 62000, maxPerKw: 72000, label: '1 – 2 kW On-Grid' },
    { minKw: 2.1, maxKw: 3, minPerKw: 56000, maxPerKw: 64000, label: '2 – 3 kW On-Grid' },
    { minKw: 3.1, maxKw: 10, minPerKw: 50000, maxPerKw: 58000, label: '3+ kW On-Grid' },
  ] as PriceBand[],
  homeHybridPremiumPerKw: {
    minExtra: 18000,
    maxExtra: 28000,
    note: 'Hybrid systems include battery storage and dual-mode inverter.',
  },
  industryPerKw: {
    minPerKw: 38000,
    maxPerKw: 46000,
    note: 'Commercial & industrial turnkey EPC range (varies by roof sheet vs RCC and capacity).',
  },
} as const;
