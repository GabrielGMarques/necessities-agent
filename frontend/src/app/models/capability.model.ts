export interface Capability {
  _id: string;
  name: string;
  category: 'service' | 'product' | 'technology' | 'solution';
  description: string;
  keywords: string[];
  sourceFile: string;
  sourceType: string;
  companyName: string;
  createdAt: string;
}

export interface CapabilityStats {
  total: number;
  byCategory: { _id: string; count: number }[];
}
