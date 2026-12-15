export interface PumpSizingRow {
  hp: number;
  recommendedArrayKwMin: number;
  recommendedArrayKwMax: number;
  typicalHeadMetres: string;
  pumpOptions: string;
}

export const pumpSizingTable: PumpSizingRow[] = [
  {
    hp: 3,
    recommendedArrayKwMin: 3.0,
    recommendedArrayKwMax: 3.3,
    typicalHeadMetres: '20 – 50 m',
    pumpOptions: 'Surface / Open-well or Shallow Borewell (DC/AC)',
  },
  {
    hp: 5,
    recommendedArrayKwMin: 4.8,
    recommendedArrayKwMax: 5.4,
    typicalHeadMetres: '40 – 85 m',
    pumpOptions: 'Borewell Submersible or High-Head Open-well',
  },
  {
    hp: 7.5,
    recommendedArrayKwMin: 6.75,
    recommendedArrayKwMax: 8.1,
    typicalHeadMetres: '60 – 120 m',
    pumpOptions: 'Deep Borewell Submersible with VFD controller',
  },
  {
    hp: 10,
    recommendedArrayKwMin: 9.0,
    recommendedArrayKwMax: 10.8,
    typicalHeadMetres: '80 – 160 m',
    pumpOptions: 'Heavy-duty Agricultural Borewell & Drip Irrigation',
  },
];
