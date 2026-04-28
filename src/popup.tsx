import { useCallback, useEffect, useMemo, useState } from "react"

import { getSite, startAnalysis, getJobStatus } from "./api"
import { getDashboardUrl } from "./config"
import { getCurrentTab } from "./tabs"
import { formatDate, getScoreLabel, getScoreTone } from "./score"
import { isActiveStatus, STATUS_LABELS } from "./status"
import type { AnalysisStatus, PageSignal, Site } from "./types"

import "./style.css"

type ViewState =
  | { type: "loading" }
  | { type: "invalid" }
  | { type: "found"; site: Site }
  | { type: "not_found" }
  | { type: "analyzing"; jobId: string; status: AnalysisStatus }
  | { type: "error"; message: string }

function Popup() {
  const [state, setState] = useState<ViewState>({ type: "loading" })
  const [domain, setDomain] = useState("")
  const [currentUrl, setCurrentUrl] = useState("")
  const [dashboardUrl, setDashboardUrl] = useState("")
  const [signal, setSignal] = useState<PageSignal | null>(null)

  const loadCurrentSite = useCallback(async () => {
    setState({ type: "loading" })

    try {
      const tab = await getCurrentTab()

      if (!tab) {
        setState({ type: "invalid" })
        return
      }

      setDomain(tab.domain)
      setCurrentUrl(tab.url)

      const [lookup, configuredDashboardUrl] = await Promise.all([
        getSite(tab.domain),
        getDashboardUrl()
      ])

      setDashboardUrl(configuredDashboardUrl)
      setState(lookup.found ? { type: "found", site: lookup.site } : { type: "not_found" })
    } catch (error) {
      setState({
        type: "error",
        message: error instanceof Error ? error.message : "Unable to load privacy score."
      })
    }
  }, [])

  useEffect(() => {
    loadCurrentSite()
  }, [loadCurrentSite])

  useEffect(() => {
    async function loadSignal() {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })

      if (!tab?.id) return

      const response = await chrome.tabs
        .sendMessage(tab.id, { type: "PRIVACY_PEEK_GET_SIGNAL" })
        .catch(() => null)

      if (response?.signal) {
        setSignal(response.signal)
      }
    }

    loadSignal()
  }, [])

  const analyzeSite = useCallback(async () => {
    if (!domain) return

    try {
      const response = await startAnalysis(domain)
      setState({ type: "analyzing", jobId: response.job_id, status: response.status })
    } catch (error) {
      setState({
        type: "error",
        message: error instanceof Error ? error.message : "Unable to start analysis."
      })
    }
  }, [domain])

  useEffect(() => {
    if (state.type !== "analyzing" || !isActiveStatus(state.status)) {
      return
    }

    let attempts = 0
    const intervalId = window.setInterval(async () => {
      attempts += 1

      try {
        const job = await getJobStatus(state.jobId)
        setState({ type: "analyzing", jobId: state.jobId, status: job.status })

        if (job.status === "complete") {
          window.clearInterval(intervalId)
          await loadCurrentSite()
        }

        if (job.status === "error") {
          window.clearInterval(intervalId)
          setState({ type: "error", message: "The analysis job failed. Try again later." })
        }

        if (attempts >= 45) {
          window.clearInterval(intervalId)
          setState({
            type: "error",
            message: "Analysis is taking longer than expected. Check the dashboard later."
          })
        }
      } catch (error) {
        window.clearInterval(intervalId)
        setState({
          type: "error",
          message: error instanceof Error ? error.message : "Unable to check job status."
        })
      }
    }, 2000)

    return () => window.clearInterval(intervalId)
  }, [loadCurrentSite, state])

  const signalText = useMemo(() => {
    if (!signal) return "Manual lookup"
    if (signal.isPolicyPage) return "Policy page detected"
    if (signal.isLoginPage) return "Decision point detected"
    return "Browsing lookup"
  }, [signal])

  return (
    <main className="popup-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Privacy Peek</p>
          <h1>{domain || "Current page"}</h1>
        </div>
        <a className="icon-link" href="/options.html" title="Extension options">
          Settings
        </a>
      </header>

      {domain && <p className="context-pill">{signalText}</p>}

      {state.type === "loading" && <LoadingState />}
      {state.type === "invalid" && <InvalidState />}
      {state.type === "found" && (
        <FoundState site={state.site} dashboardUrl={dashboardUrl} />
      )}
      {state.type === "not_found" && (
        <NotFoundState domain={domain} currentUrl={currentUrl} onAnalyze={analyzeSite} />
      )}
      {state.type === "analyzing" && (
        <AnalyzingState status={state.status} jobId={state.jobId} />
      )}
      {state.type === "error" && (
        <ErrorState message={state.message} onRetry={loadCurrentSite} />
      )}
    </main>
  )
}

function LoadingState() {
  return (
    <section className="panel centered">
      <div className="spinner" />
      <p>Checking Privacy Peek...</p>
    </section>
  )
}

function InvalidState() {
  return (
    <section className="panel">
      <h2>This page cannot be analyzed</h2>
      <p className="muted">
        Open a public website over HTTP or HTTPS, then click Privacy Peek again.
      </p>
    </section>
  )
}

function FoundState({ site, dashboardUrl }: { site: Site; dashboardUrl: string }) {
  const score = Math.round(site.overall_score)
  const tone = getScoreTone(score)

  return (
    <section className="stack">
      <div className={`score-card ${tone}`}>
        <div className="score-ring" aria-label={`Overall score ${score} out of 100`}>
          <span>{score}</span>
        </div>
        <div>
          <p className="eyebrow">Overall privacy score</p>
          <h2>{getScoreLabel(score)}</h2>
          <p className="muted">Last analyzed {formatDate(site.last_analyzed)}</p>
        </div>
      </div>

      <p className="reasoning">{site.reasoning}</p>

      <div className="category-list">
        {site.category_scores.slice(0, 5).map((category) => (
          <div className="category-row" key={category.category_name}>
            <span>{category.category_name}</span>
            <strong>{category.category_score}/10</strong>
          </div>
        ))}
      </div>

      <div className="button-row">
        <a className="button primary" href={`${dashboardUrl}/site/${site._id}`} target="_blank">
          Full report
        </a>
        <a className="button" href={site.normalized_base_url} target="_blank">
          Visit site
        </a>
      </div>
    </section>
  )
}

function NotFoundState({
  domain,
  currentUrl,
  onAnalyze
}: {
  domain: string
  currentUrl: string
  onAnalyze: () => void
}) {
  return (
    <section className="panel">
      <h2>No score yet</h2>
      <p className="muted">
        Privacy Peek has not analyzed {domain}. Start a scan and check back when it
        finishes.
      </p>
      <button className="button primary full" onClick={onAnalyze}>
        Analyze now
      </button>
      <a className="text-link" href={currentUrl} target="_blank">
        Continue browsing
      </a>
    </section>
  )
}

function AnalyzingState({ status, jobId }: { status: AnalysisStatus; jobId: string }) {
  return (
    <section className="panel centered">
      <div className="spinner" />
      <h2>{STATUS_LABELS[status]}</h2>
      <p className="muted">Job {jobId.slice(-8)}</p>
    </section>
  )
}

function ErrorState({
  message,
  onRetry
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <section className="panel">
      <h2>Something went wrong</h2>
      <p className="muted">{message}</p>
      <button className="button primary full" onClick={onRetry}>
        Retry
      </button>
    </section>
  )
}

export default Popup
