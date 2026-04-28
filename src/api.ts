import { getApiBaseUrl } from "./config"
import type { AnalyzeResponse, JobResponse, SiteLookupResponse } from "./types"

type RequestOptions = RequestInit & {
  timeoutMs?: number
}

async function requestJson<T>(
  path: string,
  { timeoutMs = 15000, ...init }: RequestOptions = {}
): Promise<T> {
  const baseUrl = await getApiBaseUrl()

  if (!baseUrl) {
    throw new Error("Set the Convex HTTP API URL in extension options.")
  }

  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs)

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...init.headers
      }
    })

    const text = await response.text()
    const body = text ? JSON.parse(text) : null

    if (!response.ok) {
      const message =
        typeof body?.error === "string"
          ? body.error
          : `Request failed with status ${response.status}`
      throw new Error(message)
    }

    return body as T
  } finally {
    window.clearTimeout(timeout)
  }
}

export function getSite(input: string): Promise<SiteLookupResponse> {
  return requestJson(`/api/site?url=${encodeURIComponent(input)}`)
}

export function startAnalysis(siteInput: string): Promise<AnalyzeResponse> {
  return requestJson("/api/analyze", {
    method: "POST",
    body: JSON.stringify({ site_input: siteInput }),
    timeoutMs: 30000
  })
}

export function getJobStatus(jobId: string): Promise<JobResponse> {
  return requestJson(`/api/job?id=${encodeURIComponent(jobId)}`)
}
