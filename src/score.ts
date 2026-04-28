export function getScoreTone(score: number): "good" | "fair" | "poor" {
  if (score >= 75) return "good"
  if (score >= 50) return "fair"
  return "poor"
}

export function getScoreLabel(score: number): string {
  if (score >= 75) return "Strong"
  if (score >= 50) return "Mixed"
  return "Risky"
}

export function formatDate(value: string): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(date)
}
