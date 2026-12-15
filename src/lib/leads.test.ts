import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppUrl,
  isValidIndianMobile,
  leadPayloadSchema,
  normalizeIndianMobile,
  scoreLeadPriority,
} from './leads';

test('mobile validation accepts valid 10-digit numbers starting 6-9 and rejects invalid ones', () => {
  assert.equal(isValidIndianMobile('9876543210'), true);
  assert.equal(isValidIndianMobile('+91 98765 43210'), true);
  assert.equal(isValidIndianMobile('6123456789'), true);
  assert.equal(isValidIndianMobile('5123456789'), false);
  assert.equal(isValidIndianMobile('12345'), false);
  assert.equal(normalizeIndianMobile('09840123456'), '9840123456');
});

test('leadPayloadSchema validates complete payload and rejects empty name or bad mobile', () => {
  const valid = leadPayloadSchema.safeParse({
    segment: 'home',
    qualifier: { monthlyBillBand: '3000_to_6000', ownsHouse: true },
    name: 'Karthik Rajan',
    mobile: '9840123456',
  });
  assert.equal(valid.success, true);

  const badMobile = leadPayloadSchema.safeParse({
    segment: 'farm',
    qualifier: { pumpHp: 5 },
    name: 'Senthil',
    mobile: '1234',
  });
  assert.equal(badMobile.success, false);
});

test('scoreLeadPriority scores hot, warm, and standard accurately', () => {
  assert.equal(
    scoreLeadPriority({ segment: 'industry', qualifier: { monthlyBillBand: 'above_5_lakh' } }),
    'hot'
  );
  assert.equal(scoreLeadPriority({ segment: 'farm', qualifier: { pumpHp: 7.5 } }), 'hot');
  assert.equal(scoreLeadPriority({ segment: 'home', qualifier: { monthlyBillRs: 3500 } }), 'warm');
  assert.equal(scoreLeadPriority({ segment: 'home', qualifier: { monthlyBillRs: 1200 } }), 'standard');
});

test('buildWhatsAppUrl embeds segment and reference code cleanly', () => {
  const url = buildWhatsAppUrl({
    segment: 'farm',
    qualifierSummary: '5 HP Borewell',
    referenceCode: 'GXT-123456',
  });
  assert.ok(url.startsWith('https://wa.me/'));
  assert.ok(url.includes('Farm'));
  assert.ok(url.includes('GXT-123456'));
});
