import type { QuantumCatalogue, QuantumWorkloadType } from "../../types/quantum.type"

function formatSparkCredits(millicredits: number, locale: string): string {
  const credits = millicredits / 1000
  const formatter = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3
  })

  return `${formatter.format(credits)} Spark`
}

function formatMetricNumber(value: number | null, locale: string, digits = 4): string {
  if (value === null) {
    return "—"
  }

  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  }).format(value)
}

function formatTimestamp(iso: string, locale: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) {
    return iso
  }

  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(date)
}

function workloadLabel(text: QuantumCatalogue, workload: QuantumWorkloadType): string {
  return text[`quantum.workload.${workload}`]
}

function flattenScalarMetrics(metrics: Readonly<Record<string, unknown>>): readonly (readonly [string, string])[] {
  const rows: (readonly [string, string])[] = []

  for (const [key, value] of Object.entries(metrics)) {
    if (typeof value === "number") {
      rows.push([key, Number.isInteger(value) ? String(value) : value.toFixed(4)])
    } else if (typeof value === "string" || typeof value === "boolean") {
      rows.push([key, String(value)])
    }
  }

  return rows
}

export { flattenScalarMetrics, formatMetricNumber, formatSparkCredits, formatTimestamp, workloadLabel }
