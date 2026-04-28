import type { AnalysisStatus } from "./types"

export const STATUS_LABELS: Record<AnalysisStatus, string> = {
  queued: "Queued",
  checking_recent: "Checking cached analyses",
  getting_site_info: "Getting site details",
  reading_policies: "Reading policies",
  categorizing_and_scoring: "Scoring categories",
  computing_overall_score: "Computing overall score",
  finalizing: "Finalizing",
  complete: "Analysis complete",
  error: "Analysis failed"
}

export const ACTIVE_STATUSES: AnalysisStatus[] = [
  "queued",
  "checking_recent",
  "getting_site_info",
  "reading_policies",
  "categorizing_and_scoring",
  "computing_overall_score",
  "finalizing"
]

export function isActiveStatus(status: AnalysisStatus): boolean {
  return ACTIVE_STATUSES.includes(status)
}
