import { useEffect, useState } from "react"

import {
  DEFAULT_API_BASE_URL,
  DEFAULT_DASHBOARD_URL,
  getApiBaseUrl,
  getDashboardUrl,
  setApiBaseUrl,
  setDashboardUrl
} from "./config"

import "./style.css"

function Options() {
  const [apiBaseUrl, setApiBaseUrlValue] = useState(DEFAULT_API_BASE_URL)
  const [dashboardUrl, setDashboardUrlValue] = useState(DEFAULT_DASHBOARD_URL)
  const [message, setMessage] = useState("")

  useEffect(() => {
    Promise.all([getApiBaseUrl(), getDashboardUrl()]).then(([apiUrl, appUrl]) => {
      setApiBaseUrlValue(apiUrl)
      setDashboardUrlValue(appUrl)
    })
  }, [])

  async function saveOptions(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await Promise.all([setApiBaseUrl(apiBaseUrl), setDashboardUrl(dashboardUrl)])
    setMessage("Saved")
    window.setTimeout(() => setMessage(""), 2000)
  }

  return (
    <main className="options-shell">
      <form className="settings-panel" onSubmit={saveOptions}>
        <p className="eyebrow">Privacy Peek</p>
        <h1>Extension settings</h1>

        <label>
          Convex HTTP API URL
          <input
            value={apiBaseUrl}
            onChange={(event) => setApiBaseUrlValue(event.target.value)}
            placeholder="https://your-deployment.convex.site"
          />
        </label>

        <label>
          Dashboard URL
          <input
            value={dashboardUrl}
            onChange={(event) => setDashboardUrlValue(event.target.value)}
            placeholder="https://privacypeek.vercel.app"
          />
        </label>

        <button className="button primary" type="submit">
          Save settings
        </button>
        {message && <p className="saved-message">{message}</p>}
      </form>
    </main>
  )
}

export default Options
