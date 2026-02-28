import { Capability } from './capability.model';
import { Client } from './client.model';

export interface MatchedCapability {
  capability: Capability;
  relevanceScore: number;
  reasoning: string;
}

export interface Match {
  _id: string;
  client: Client;
  clientNeed: string;
  matchedCapabilities: MatchedCapability[];
  overallScore: number;
  summary: string;
  recommendedAction: string;
  status: 'new' | 'reviewed' | 'contacted' | 'in_progress' | 'closed';
  assignedTo: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface MatchStats {
  total: number;
  averageScore: number;
  byStatus: { _id: string; count: number; avgScore: number }[];
  topMatches: Match[];
}
