import { pricingConfig } from '../config/pricing';
import { pumpSizingTable, type PumpSizingRow } from '../config/pumpSizing';
import { schemesConfig } from '../config/schemes';
import { tariffConfig } from '../config/tariff';

export interface HomeCalcInput {
  monthlyBillRs?: number;
  monthlyUnits?: number;
  ownsHouse: boolean;
}

export interface HomeCalcResult {
  inputUnitsPerMonth: number;
  estimatedBillBefore: number;
  recommendedKwMin: number;
  recommendedKwMax: number;
  recommendedKwPoint: number;
  bandLabel: string;
  estimatedMonthlyGenerationRange: [number, number];
  estimatedMonthlySavingRange: [number, number];
  subsidyAmount: number;
  subsidyVerified: boolean;
  costBeforeSubsidyRange: [number, number];
  costAfterSubsidyRange: [number, number];
  paybackYearsRange: [number, number];
  tariffVerified: boolean;
  assumptions: string[];
}

export interface FarmCalcInput {
  hp: number;
  dailyHours: number;
}

export interface FarmCalcResult {
  hp: number;
  dailyHours: number;
  matchedRow: PumpSizingRow;
  suggestedArrayKwRange: [number, number];
  estimatedDailyGenerationKwh: [number, number];
  subsidyGuidanceNote: string;
  subsidyVerified: boolean;
}

export type IndustryBillBand = 'under_1_lakh' | '1_to_5_lakh' | 'above_5_lakh' | 'not_sure';

export interface IndustryCalcInput {
  monthlyBillBand: IndustryBillBand;
  roofAreaSqFt: number;
}

export interface IndustryCalcResult {
  roofAreaSqFt: number;
  maxRoofCapacityKw: number;
  indicativeCapacityRangeKw: [number, number];
  indicativeCostRangeRs: [number, number];
  feasibilityNote: string;
}

export type SystemConfiguration = 'on-grid' | 'off-grid' | 'hybrid';

export interface ConfigPickerAnswers {
  reliableGrid: boolean;
  needsOutageBackup: boolean;
  priority: 'lower_bills' | 'backup' | 'both';
}

export function calculateMonthlyBillFromUnits(units: number): number {
  const safeUnits = Math.max(0, units);
  if (safeUnits === 0) return 0;

  let remaining = safeUnits;
  let prevCap = 0;
  let total = 0;

  for (const slab of tariffConfig.domesticSlabsMonthly) {
    const slabSize = slab.upToUnits === Infinity ? remaining : slab.upToUnits - prevCap;
    const unitsInSlab = Math.min(remaining, slabSize);
    total += unitsInSlab * slab.ratePerUnit;
    remaining -= unitsInSlab;
    prevCap = slab.upToUnits;
    if (remaining <= 0) break;
  }

  return Math.round(total);
}

export function estimateMonthlyUnitsFromBill(billRs: number): number {
  const safeBill = Math.max(0, billRs);
  if (safeBill === 0) return 0;

  // Binary search over units since calculateMonthlyBillFromUnits is monotonically non-decreasing
  let low = 0;
  let high = 5000;
  for (let i = 0; i < 24; i++) {
    const mid = (low + high) / 2;
    if (calculateMonthlyBillFromUnits(mid) < safeBill) {
      low = mid;
    } else {
      high = mid;
    }
  }
  return Math.max(tariffConfig.assumptions.freeUnitsPerMonth, Math.round((low + high) / 2));
}

export function calculatePmSuryaGharSubsidy(kw: number, ownsHouse: boolean): number {
  if (!ownsHouse || kw <= 0) return 0;
  const { perKwFirstTwo, thirdKwRate, maxSubsidy } = schemesConfig.pmSuryaGhar.slabs;
  const firstTwo = Math.min(kw, 2) * perKwFirstTwo;
  const third = kw > 2 ? Math.min(kw - 2, 1) * thirdKwRate : 0;
  return Math.min(maxSubsidy, Math.round(firstTwo + third));
}

function getPriceBandForKw(kw: number) {
  for (const band of pricingConfig.homeOnGridPerKw) {
    if (kw <= band.maxKw) return band;
  }
  return pricingConfig.homeOnGridPerKw[pricingConfig.homeOnGridPerKw.length - 1];
}

export function calculateHomeSolar(input: HomeCalcInput): HomeCalcResult {
  const rawUnits =
    typeof input.monthlyUnits === 'number' && !Number.isNaN(input.monthlyUnits)
      ? Math.max(0, input.monthlyUnits)
      : estimateMonthlyUnitsFromBill(input.monthlyBillRs ?? 0);

  const estimatedBillBefore =
    typeof input.monthlyBillRs === 'number' && input.monthlyBillRs > 0 && typeof input.monthlyUnits !== 'number'
      ? Math.round(input.monthlyBillRs)
      : calculateMonthlyBillFromUnits(rawUnits);

  const unitsPerKw = tariffConfig.assumptions.unitsPerKwPerMonth;

  // PM Surya Ghar bands
  let recommendedKwMin = 1;
  let recommendedKwMax = 2;
  let bandLabel = '1 to 2 kW (Up to 150 units/mo band)';

  if (rawUnits <= 150) {
    recommendedKwMin = 1;
    recommendedKwMax = 2;
    bandLabel = '1 to 2 kW (Up to 150 units/mo band)';
  } else if (rawUnits <= 300) {
    recommendedKwMin = 2;
    recommendedKwMax = 3;
    bandLabel = '2 to 3 kW (150 to 300 units/mo band)';
  } else {
    const neededKw = Math.max(3, Math.ceil((rawUnits - tariffConfig.assumptions.freeUnitsPerMonth) / unitsPerKw));
    recommendedKwMin = Math.max(3, neededKw - 1);
    recommendedKwMax = Math.max(recommendedKwMin + 1, Math.min(15, neededKw));
    bandLabel = `${recommendedKwMin} to ${recommendedKwMax} kW (Above 300 units/mo band)`;
  }

  const recommendedKwPoint =
    rawUnits === 0 ? 1 : Number(((recommendedKwMin + recommendedKwMax) / 2).toFixed(1));

  const genMin = Math.round(recommendedKwMin * unitsPerKw * 0.92);
  const genMax = Math.round(recommendedKwMax * unitsPerKw * 1.04);

  // Bill after solar preserves baseline fixed/non-offset charges (never claims zero bill)
  const billAfterMinGen = calculateMonthlyBillFromUnits(Math.max(0, rawUnits - genMax));
  const billAfterMaxGen = calculateMonthlyBillFromUnits(Math.max(0, rawUnits - genMin));

  const rawSavingLow = Math.max(0, estimatedBillBefore - billAfterMaxGen);
  const rawSavingHigh = Math.max(rawSavingLow, estimatedBillBefore - billAfterMinGen);

  // Cap displayed monthly saving conservatively at 90% of estimated bill before solar (no zero-bill claim)
  const savingLow = rawUnits === 0 ? 0 : Math.round(Math.min(rawSavingLow, estimatedBillBefore * 0.85));
  const savingHigh = rawUnits === 0 ? 0 : Math.round(Math.min(rawSavingHigh, estimatedBillBefore * 0.92));

  const subsidyAmount = calculatePmSuryaGharSubsidy(recommendedKwPoint, input.ownsHouse);
  const bandPricing = getPriceBandForKw(recommendedKwPoint);

  const costBeforeMin = Math.round(recommendedKwMin * bandPricing.minPerKw);
  const costBeforeMax = Math.round(recommendedKwMax * bandPricing.maxPerKw);
  const costAfterMin = Math.max(0, costBeforeMin - subsidyAmount);
  const costAfterMax = Math.max(costAfterMin, costBeforeMax - subsidyAmount);

  const annualSavingLow = savingLow * 12;
  const annualSavingHigh = savingHigh * 12;

  const paybackMin = annualSavingHigh > 0 ? Number((costAfterMin / annualSavingHigh).toFixed(1)) : 0;
  const paybackMax = annualSavingLow > 0 ? Number((costAfterMax / annualSavingLow).toFixed(1)) : 0;

  return {
    inputUnitsPerMonth: rawUnits,
    estimatedBillBefore,
    recommendedKwMin,
    recommendedKwMax,
    recommendedKwPoint,
    bandLabel,
    estimatedMonthlyGenerationRange: [genMin, genMax],
    estimatedMonthlySavingRange: [savingLow, savingHigh],
    subsidyAmount,
    subsidyVerified: schemesConfig.pmSuryaGhar.verified,
    costBeforeSubsidyRange: [costBeforeMin, costBeforeMax],
    costAfterSubsidyRange: [costAfterMin, costAfterMax],
    paybackYearsRange: [paybackMin, Math.max(paybackMin, paybackMax)],
    tariffVerified: tariffConfig.verified,
    assumptions: [
      tariffConfig.assumptions.yieldNote,
      tariffConfig.confirmationNote,
      pricingConfig.note,
      'Monthly savings are estimates; fixed meter charges still apply (solar does not guarantee a zero bill).',
    ],
  };
}

export function calculateFarmSolar(input: FarmCalcInput): FarmCalcResult {
  const safeHours = Math.max(1, Math.min(12, input.dailyHours || 6));
  const matched =
    pumpSizingTable.find((r) => r.hp === input.hp) ??
    pumpSizingTable.reduce((prev, curr) =>
      Math.abs(curr.hp - input.hp) < Math.abs(prev.hp - input.hp) ? curr : prev
    );

  // Average ~4.5 peak sun hours/day in Tamil Nadu adjusted by running demand factor
  const dailyFactor = safeHours >= 8 ? 4.8 : safeHours >= 6 ? 4.2 : 3.6;
  const dailyMin = Number((matched.recommendedArrayKwMin * dailyFactor * 0.85).toFixed(1));
  const dailyMax = Number((matched.recommendedArrayKwMax * dailyFactor).toFixed(1));

  return {
    hp: matched.hp,
    dailyHours: safeHours,
    matchedRow: matched,
    suggestedArrayKwRange: [matched.recommendedArrayKwMin, matched.recommendedArrayKwMax],
    estimatedDailyGenerationKwh: [dailyMin, dailyMax],
    subsidyGuidanceNote: schemesConfig.pmKusum.guidanceNote,
    subsidyVerified: schemesConfig.pmKusum.verified,
  };
}

export function calculateIndustrySolar(input: IndustryCalcInput): IndustryCalcResult {
  const safeRoof = Math.max(0, input.roofAreaSqFt || 0);
  const maxRoofKw = Math.floor(safeRoof / tariffConfig.assumptions.sqftPerKw);

  let demandRange: [number, number] = [15, 40];
  if (input.monthlyBillBand === 'under_1_lakh') {
    demandRange = [10, 35];
  } else if (input.monthlyBillBand === '1_to_5_lakh') {
    demandRange = [35, 150];
  } else if (input.monthlyBillBand === 'above_5_lakh') {
    demandRange = [150, 500];
  }

  const cappedMin = maxRoofKw >= 5 ? Math.max(5, Math.min(demandRange[0], maxRoofKw)) : 0;
  const cappedMax = maxRoofKw >= 5 ? Math.max(cappedMin, Math.min(demandRange[1], maxRoofKw)) : 0;

  const costMin = cappedMin * pricingConfig.industryPerKw.minPerKw;
  const costMax = cappedMax * pricingConfig.industryPerKw.maxPerKw;

  return {
    roofAreaSqFt: safeRoof,
    maxRoofCapacityKw: maxRoofKw,
    indicativeCapacityRangeKw: [cappedMin, cappedMax],
    indicativeCostRangeRs: [costMin, costMax],
    feasibilityNote:
      maxRoofKw < 5
        ? 'Minimum ~500 sq ft shadow-free roof area is typically needed for a 5 kW commercial array. Request a site feasibility study.'
        : 'Capacity is capped by usable roof area (assuming ~100 sq ft per kW). Commercial tariff & payback are confirmed during your engineering feasibility study.',
  };
}

export function recommendSystemConfiguration(answers: ConfigPickerAnswers): SystemConfiguration {
  if (!answers.reliableGrid) {
    return 'off-grid';
  }
  if (answers.needsOutageBackup || answers.priority === 'backup' || answers.priority === 'both') {
    return 'hybrid';
  }
  return 'on-grid';
}
