import type { PlasmoCSConfig } from "plasmo"

import { detectPageSignal } from "../tabs"

export const config: PlasmoCSConfig = {
  matches: ["http://*/*", "https://*/*"],
  run_at: "document_idle"
}

function getSignal() {
  return detectPageSignal(location.href, document.title, document.body?.innerText ?? "")
}

function publishSignal() {
  chrome.runtime.sendMessage({
    type: "PRIVACY_PEEK_PAGE_SIGNAL",
    signal: getSignal()
  })
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "PRIVACY_PEEK_GET_SIGNAL") {
    sendResponse({ signal: getSignal() })
  }
})

publishSignal()
