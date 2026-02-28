export interface ClientNeed {
  need: string;
  priority: 'high' | 'medium' | 'low';
  context: string;
}

export interface Client {
  _id: string;
  name: string;
  industry: string;
  website: string;
  description: string;
  needs: ClientNeed[];
  sourceFile: string;
  sourceType: string;
  contactInfo: {
    email?: string;
    phone?: string;
    address?: string;
  };
  createdAt: string;
}

export interface ClientStats {
  total: number;
  totalNeeds: number;
  byIndustry: { _id: string; count: number }[];
}
