export type SegmentType = 'home' | 'farm' | 'industry';

export interface VerifiedProject {
  id: string;
  title: string;
  district: string;
  segment: SegmentType;
  capacityKw: number;
  year: number;
  image: string;
  verified: boolean;
}

export interface VerifiedTestimonial {
  id: string;
  name: string;
  location: string;
  segment: SegmentType;
  quote: string;
  verified: boolean;
}

export interface VerifiedCredential {
  id: string;
  title: string;
  issuer: string;
  verified: boolean;
}

export interface VerifiedBillComparison {
  id: string;
  district: string;
  systemKw: number;
  beforeAmount: string;
  afterAmount: string;
  period: string;
  verified: boolean;
}

// Strict content integrity: items remain verified: false until GreenXT supplies real signed-off records.
export const proofConfig = {
  projects: [] as VerifiedProject[],
  testimonials: [] as VerifiedTestimonial[],
  credentials: [] as VerifiedCredential[],
  billExamples: [] as VerifiedBillComparison[],
};
