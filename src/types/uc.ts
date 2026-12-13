export type FeeModel = 'Fixed Upfront Rate' | 'Inspection Fee + On-Site Rate Card';

export type UCCoreCategory =
  | 'Kitchen Cleaning'
  | 'Bathroom Cleaning'
  | 'Full-Home Deep Cleaning'
  | 'Sofa/Mattress Cleaning'
  | 'Pest Control'
  | 'AC Service & Repair'
  | 'Appliance Repair'
  | 'Electrician'
  | 'Plumber'
  | 'Carpenter'
  | 'Salon/Spa';

export interface AddOnOption {
  id: string;
  name: string;
  covers_task: string;
  linked_service_id?: string;
  note: string;
}

export interface DoubtQA {
  question: string;
  answer: string;
}

export interface UCServiceItem {
  service_id: string;
  service_name: string;
  category: UCCoreCategory;
  is_bundle: boolean;
  included_tasks: string[];
  excluded_tasks: string[];
  add_on_options: AddOnOption[];
  prep_required: string;
  prep_minutes: number;
  drying_or_usability_window: string;
  fee_model: FeeModel;
  fee_detail: string;
  public_starting_price: string;
  post_service_price_change: string;
  estimated_duration: string;
  public_rating_tier: string;
  commonly_paired_services: string[];
  trust_note: string;
  starter_doubts: DoubtQA[];
}

export interface ScopeTaskItem {
  label: string;
  status: 'included' | 'excluded';
  add_on_id?: string;
  linked_service_id?: string;
  add_on_label?: string;
}

export interface RefinementChip {
  id: string;
  label: string;
  active: boolean;
  effect: string;
}

export interface ClarifyingPrompt {
  question: string;
  chips: { id: string; label: string }[];
}

export interface SplitCategoryAlert {
  required: boolean;
  order_instruction: string;
  secondary_service_ids: string[];
}

export interface RealityCardData {
  primary_service: UCServiceItem;
  secondary_services: UCServiceItem[];
  is_bundle_match: boolean;
  bundle_badge_text?: string;
  scope_items: ScopeTaskItem[];
  prep_summary: string;
  prep_minutes: number;
  drying_window: string;
  fee_model: FeeModel;
  fee_detail: string;
  public_starting_price: string;
  post_service_price_change: string;
  estimated_duration: string;
  split_alert: SplitCategoryAlert;
  trust_note: string;
  paired_services: UCServiceItem[];
  refinement_chips: RefinementChip[];
  starter_doubts: DoubtQA[];
  ai_source: 'catalog-router' | 'gemini-live' | 'openai-live';
  reasoning_note?: string;
}

export interface VoiceChip {
  id: string;
  text: string;
}

export type AIProvider = 'auto' | 'gemini' | 'openai';

export interface AIConfig {
  provider: AIProvider;
  apiKey: string;
}
