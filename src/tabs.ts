export type CurrentTab = {
  url: string
  title?: string
  domain: string
}

export async function getCurrentTab(): Promise<CurrentTab | null> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })

  if (!tab?.url) {
    return null
  }

  return parseAnalyzableTab(tab.url, tab.title)
}

export function parseAnalyzableTab(urlValue: string, title?: string): CurrentTab | null {
  try {
    const url = new URL(urlValue)

    if (!["http:", "https:"].includes(url.protocol)) {
      return null
    }

    if (
      url.hostname === "localhost" ||
      url.hostname === "127.0.0.1" ||
      url.hostname.endsWith(".local")
    ) {
      return null
    }

    return {
      url: url.href,
      title,
      domain: url.hostname.replace(/^www\./, "")
    }
  } catch {
    return null
  }
}

export function detectPageSignal(urlValue: string, title = "", bodyText = "") {
  const source = `${urlValue} ${title} ${bodyText.slice(0, 4000)}`.toLowerCase()
  const url = new URL(urlValue)
  const path = url.pathname.toLowerCase()

  const isPolicyPage =
    /\bprivacy\b|\bpolicy\b|\bterms\b|\btos\b|cookie-policy|data-protection/.test(
      `${path} ${title.toLowerCase()}`
    )

  const isLoginPage =
    /\blog\s?in\b|\bsign\s?in\b|\bauth\b|\baccount\b|\bregister\b|\bsign\s?up\b/.test(
      source
    ) ||
    document.querySelectorAll(
      "input[type='password'], form[action*='login' i], form[action*='signin' i], form[action*='signup' i]"
    ).length > 0

  return {
    isLoginPage,
    isPolicyPage,
    label: isPolicyPage ? "Policy page" : isLoginPage ? "Login page" : "Browsing"
  }
}
