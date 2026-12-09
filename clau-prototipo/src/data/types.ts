// Clau prototype — entity types. All demo data is fictional.
export type Status = 'verificado' | 'declarado' | 'pendiente' | 'restriccion' | 'insuficiente'
export type Topic = 'overview' | 'licencias' | 'tecnica' | 'historial' | 'mercado' | 'finanzas'

export interface Meta { dataset_version: string; generated: string; fictional: true; disclaimer: string }
export interface Parcel { id: string; label: string; district: string; cadastral_ref: string | null; zoning_code: string; heritage_protection: string | null; fictional: true }
export interface CommercialUnit {
  id: string; parcel_id: string; code: string; name: string; address_label: string; district: string; neighbourhood: string
  surface_m2: number; rent_month: number; traspaso: number | null; current_activity: string | null; license_status: string | null
  extraction: string | null; estimated_investment: number; fit_cafe: number; risks: string[]; missing: string[]; source: string; fictional: true
}
export interface Activity { id: string; name: string; group: string; needs_extraction: boolean | null }
export interface Regulation { id: string; code: string; title: string; relevance: 'muy alta' | 'alta' | 'condicional' | 'baja'; summary: string; source: string; updated: string; fictional: true }
export interface Evidence { id: string; unit_id: string; topic: Topic; claim: string; status: Status; source: string; date: string; method: string; explanation: string; paths?: string[]; fictional: true }
export interface HistoryObservation { id: string; unit_id: string; year: number; category: string | null; note: string; source: string; status: Status; fictional: true }
export interface FitScore { activity: string; score: number; note: string }
export interface MarketSnapshot { id: string; unit_id: string; radius_m: number; competitors: { label: string; count: number }[]; complementary: { label: string; count: number }[]; demographics: { label: string; value: string }[]; fit_scores: FitScore[]; method: string; date: string; fictional: true }
export interface Assessment { id: string; unit_id: string; activity_id: string; version: string; status: string; created: string; method: string; changes: string; fictional: true }
export interface FinanceParams { works: number; guarantees: number; working_capital: number; ticket: number; clients_day: number; days: number; margin: number; rent: number; other_fixed: number }
export interface BusinessProject { id: string; name: string; activity_id: string; budget: number; saved_unit_ids: string[]; finance: FinanceParams }
export interface Fixtures {
  meta: Meta; parcels: Parcel[]; commercial_units: CommercialUnit[]; business_project: BusinessProject; activities: Activity[]
  regulations: Regulation[]; evidence: Evidence[]; history_observations: HistoryObservation[]; market_snapshots: MarketSnapshot[]; assessments: Assessment[]
}
