import type { PageSignal } from "./types"

function setBadge(signal?: PageSignal) {
  if (!signal) {
    chrome.action.setBadgeText({ text: "" })
    return
  }

  if (signal.isPolicyPage) {
    chrome.action.setBadgeText({ text: "P" })
    chrome.action.setBadgeBackgroundColor({ color: "#2563eb" })
    chrome.action.setTitle({ title: "Privacy Peek: policy page detected" })
    return
  }

  if (signal.isLoginPage) {
    chrome.action.setBadgeText({ text: "!" })
    chrome.action.setBadgeBackgroundColor({ color: "#d97706" })
    chrome.action.setTitle({ title: "Privacy Peek: decision point detected" })
    return
  }

  chrome.action.setBadgeText({ text: "" })
  chrome.action.setTitle({ title: "Privacy Peek" })
}

chrome.runtime.onMessage.addListener((message) => {
  if (message?.type === "PRIVACY_PEEK_PAGE_SIGNAL") {
    setBadge(message.signal)
  }
})

chrome.tabs.onActivated.addListener(() => setBadge())
chrome.tabs.onUpdated.addListener((_tabId, changeInfo) => {
  if (changeInfo.status === "loading") {
    setBadge()
  }
})
