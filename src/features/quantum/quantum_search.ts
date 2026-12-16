import type { QuantumSearch } from "../../types/quantum.type"

function quantumSearch(raw: Record<string, unknown>): QuantumSearch {
  const selected = typeof raw.selected === "string" && raw.selected.trim().length > 0 ? raw.selected.trim() : undefined
  const creating = raw.creating === true || raw.creating === "true" ? true : undefined

  if (creating === true) {
    return { creating: true }
  }

  return selected === undefined ? {} : { selected }
}

export { quantumSearch }
