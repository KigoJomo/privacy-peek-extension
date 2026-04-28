import { Storage } from "@plasmohq/storage"

const storage = new Storage()

export const DEFAULT_API_BASE_URL =
  process.env.PLASMO_PUBLIC_API_BASE_URL ?? ""

export const DEFAULT_DASHBOARD_URL =
  process.env.PLASMO_PUBLIC_DASHBOARD_URL ?? "https://privacypeek.vercel.app"

function cleanBaseUrl(value: string): string {
  return value.trim().replace(/\/+$/, "")
}

export async function getApiBaseUrl(): Promise<string> {
  const stored = await storage.get<string>("apiBaseUrl")
  return cleanBaseUrl(stored || DEFAULT_API_BASE_URL)
}

export async function setApiBaseUrl(value: string): Promise<void> {
  await storage.set("apiBaseUrl", cleanBaseUrl(value))
}

export async function getDashboardUrl(): Promise<string> {
  const stored = await storage.get<string>("dashboardUrl")
  return cleanBaseUrl(stored || DEFAULT_DASHBOARD_URL)
}

export async function setDashboardUrl(value: string): Promise<void> {
  await storage.set("dashboardUrl", cleanBaseUrl(value))
}
