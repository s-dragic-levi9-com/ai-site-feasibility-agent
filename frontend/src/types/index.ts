/**
 * Shared types for AI Site Feasibility Agent
 */

export type Locale = 'nl-NL' | 'en-US';

export interface SiteInput {
  country: string;
  address: string;
  postcode_prefix?: string;
  lat?: number;
  lon?: number;
  area_m2: number;
  building_type: 'logistics_dc' | 'industrial' | 'office' | 'retail' | 'other';
  roof_type?: 'flat' | 'pitched' | 'mixed';
  notes?: string;
}

export interface ClientContext {
  session_id?: string;
  trace_id?: string;
}

export interface ChatRequest {
  locale: Locale;
  message: string;
  site?: Partial<SiteInput>;
  client?: ClientContext;
}

export type SSEEventType = 
  | 'run.started'
  | 'tool.started'
  | 'tool.completed'
  | 'tool.failed'
  | 'brief.generated'
  | 'run.completed';

export interface SSEEvent {
  run_id: string;
  type: SSEEventType;
  ts: string;
  payload: Record<string, unknown>;
  status?: 'success' | 'partial' | 'failed';
}

export interface ToolError {
  code: string;
  message: string;
  retryable: boolean;
}

export interface GridCongestionOutput {
  tool_version: string;
  country: string;
  postcode_prefix: string;
  congestion_level: 'low' | 'medium' | 'high';
  estimated_connection_delay_months: { min: number; max: number };
  summary: string;
  source: {
    kind: 'synthetic_dataset' | 'live_api';
    s3_key?: string;
    dataset_version: string;
  };
  confidence: number;
  assumptions: string[];
}

export interface RoofCapacityOutput {
  tool_version: string;
  kwp_estimate: { min: number; max: number };
  used_area_m2: { min: number; max: number };
  method: {
    name: string;
    config_version: string;
  };
  confidence: number;
  assumptions: string[];
}

export interface CaseStudyMatch {
  project_id: string;
  title: string;
  country: string;
  capacity_kwp: number;
  summary: string;
  match_score: number;
  citations?: Array<{
    source: string;
    document_id: string;
    snippet: string;
  }>;
}

export interface SimilarProjectsOutput {
  tool_version: string;
  matches: CaseStudyMatch[];
  confidence: number;
}

export interface FeasibilityBriefSection {
  executive_summary?: string;
  grid_assessment?: {
    level: string;
    delay_months: { min: number; max: number };
    mitigations: string[];
  };
  solar_potential?: {
    kwp_min: number;
    kwp_max: number;
    key_assumptions: string[];
  };
  recommended_next_steps?: string[];
  similar_references?: Array<{ title: string; why_relevant: string }>;
  disclaimer?: string;
}

export interface FeasibilityBrief {
  tool_version: string;
  brief_version: string;
  locale: Locale;
  run_id: string;
  site: SiteInput;
  sections: FeasibilityBriefSection;
  confidence: number;
}

export interface ApproveRequest {
  run_id: string;
  brief: FeasibilityBrief;
  approved_by?: {
    name?: string;
    email?: string;
  };
}

export interface ApproveResponse {
  brief_id: string;
  status: 'approved';
  stored_at: string;
}
