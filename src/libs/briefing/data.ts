import { readFile } from "fs/promises"
import path from "path"
import { BriefingDoc, BriefingIndex } from "./types"

async function readJSON<T>(file: string, fixture?: string): Promise<T | null> {
  try {
    if (process.env.BRIEFING_DATA_DIR) {
      const dir = process.env.BRIEFING_DATA_DIR
      let json: string
      try {
        json = await readFile(path.join(dir, file), "utf8")
      } catch {
        if (!fixture) return null
        json = await readFile(path.join(dir, fixture), "utf8")
      }
      return JSON.parse(json) as T
    }
    const base =
      process.env.BRIEFING_DATA_URL ||
      "https://raw.githubusercontent.com/WWhaleFe/briefing-data/main"
    const response = await fetch(`${base.replace(/\/$/, "")}/${file}`, {
      signal: AbortSignal.timeout(10000),
    })
    return response.ok ? ((await response.json()) as T) : null
  } catch {
    return null
  }
}

export const getBriefingIndex = () => readJSON<BriefingIndex>("index.json")

export const getBriefingDoc = (key: string, date: string) => {
  if (!/^[a-zA-Z0-9_-]+$/.test(key) || !/^\d{4}-\d{2}-\d{2}$/.test(date))
    return Promise.resolve(null)
  return readJSON<BriefingDoc>(`${key}/${date}.json`, `${key}-${date}.json`)
}
