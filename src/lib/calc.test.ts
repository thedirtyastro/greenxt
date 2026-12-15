import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateFarmSolar,
  calculateHomeSolar,
  calculateIndustrySolar,
  calculateMonthlyBillFromUnits,
  calculatePmSuryaGharSubsidy,
  recommendSystemConfiguration,
} from './calc';

test('calculateHomeSolar handles zero units gracefully without negative values', () => {
  const result = calculateHomeSolar({ monthlyUnits: 0, ownsHouse: true });
  assert.equal(result.inputUnitsPerMonth, 0);
  assert.equal(result.estimatedBillBefore, 0);
  assert.equal(result.recommendedKwMin, 1);
  assert.equal(result.recommendedKwMax, 2);
  assert.deepEqual(result.estimatedMonthlySavingRange, [0, 0]);
  assert.equal(result.subsidyAmount, 30000);
});

test('calculateHomeSolar follows PM Surya Ghar bands and caps subsidy at 78000', () => {
  const mid = calculateHomeSolar({ monthlyUnits: 240, ownsHouse: true });
  assert.equal(mid.recommendedKwMin, 2);
  assert.equal(mid.recommendedKwMax, 3);
  assert.equal(mid.subsidyAmount, 69000); // 2.5 kW -> 60000 + 0.5 * 18000

  const high = calculateHomeSolar({ monthlyUnits: 750, ownsHouse: true });
  assert.ok(high.recommendedKwMin >= 3);
  assert.equal(high.subsidyAmount, 78000);

  const tenant = calculateHomeSolar({ monthlyUnits: 300, ownsHouse: false });
  assert.equal(tenant.subsidyAmount, 0);
});

test('calculateHomeSolar works from monthly bill and never promises zero bill', () => {
  const res = calculateHomeSolar({ monthlyBillRs: 4500, ownsHouse: true });
  assert.ok(res.inputUnitsPerMonth > 300);
  assert.ok(res.estimatedMonthlySavingRange[1] < res.estimatedBillBefore);
  assert.ok(res.paybackYearsRange[0] > 0 && res.paybackYearsRange[1] >= res.paybackYearsRange[0]);
});

test('calculateMonthlyBillFromUnits models 100 bi-monthly free units (50/mo) cleanly', () => {
  assert.equal(calculateMonthlyBillFromUnits(40), 0);
  assert.equal(calculateMonthlyBillFromUnits(50), 0);
  assert.ok(calculateMonthlyBillFromUnits(120) > 0);
});

test('calculatePmSuryaGharSubsidy calculates 1kW, 2kW, 3kW and 5kW correctly', () => {
  assert.equal(calculatePmSuryaGharSubsidy(1, true), 30000);
  assert.equal(calculatePmSuryaGharSubsidy(2, true), 60000);
  assert.equal(calculatePmSuryaGharSubsidy(3, true), 78000);
  assert.equal(calculatePmSuryaGharSubsidy(5, true), 78000);
  assert.equal(calculatePmSuryaGharSubsidy(3, false), 0);
});

test('calculateFarmSolar returns array size from pumpSizing without payback claim', () => {
  const res = calculateFarmSolar({ hp: 5, dailyHours: 6 });
  assert.equal(res.hp, 5);
  assert.deepEqual(res.suggestedArrayKwRange, [4.8, 5.4]);
  assert.equal(res.subsidyVerified, false);
  assert.equal('paybackYearsRange' in res, false);
});

test('calculateIndustrySolar caps capacity by roof area at 100 sqft/kW', () => {
  const smallRoof = calculateIndustrySolar({ monthlyBillBand: 'above_5_lakh', roofAreaSqFt: 5000 });
  assert.equal(smallRoof.maxRoofCapacityKw, 50);
  assert.equal(smallRoof.indicativeCapacityRangeKw[1], 50);

  const tinyRoof = calculateIndustrySolar({ monthlyBillBand: 'under_1_lakh', roofAreaSqFt: 300 });
  assert.equal(tinyRoof.indicativeCapacityRangeKw[1], 0);
});

test('recommendSystemConfiguration maps answers deterministically', () => {
  assert.equal(
    recommendSystemConfiguration({ reliableGrid: false, needsOutageBackup: true, priority: 'backup' }),
    'off-grid'
  );
  assert.equal(
    recommendSystemConfiguration({ reliableGrid: true, needsOutageBackup: true, priority: 'lower_bills' }),
    'hybrid'
  );
  assert.equal(
    recommendSystemConfiguration({ reliableGrid: true, needsOutageBackup: false, priority: 'lower_bills' }),
    'on-grid'
  );
});
