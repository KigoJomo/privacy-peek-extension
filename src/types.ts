export type AnalysisStatus =
  | "queued"
  | "checking_recent"
  | "getting_site_info"
  | "reading_policies"
  | "categorizing_and_scoring"
  | "computing_overall_score"
  | "finalizing"
  | "complete"
  | "error"

export type CategoryScore = {
  category_name: string
  category_score: number
  reasoning: string
  supporting_clauses?: string[]
}

export type Site = {
  _id: string
  normalized_base_url: string
  site_name: string
  overall_score: number
  reasoning: string
  category_scores: CategoryScore[]
  last_analyzed: string
  policy_documents_urls: string[]
}

export type SiteLookupResponse =
  | {
      found: true
      site: Site
    }
  | {
      found: false
      site: null
    }

export type AnalyzeResponse = {
  job_id: string
  status: AnalysisStatus
}

export type JobResponse = {
  job_id: string
  status: AnalysisStatus
  site_input: string
  created_at: string
  updated_at: string
}

export type PageSignal = {
  isLoginPage: boolean
  isPolicyPage: boolean
  label: string
}
