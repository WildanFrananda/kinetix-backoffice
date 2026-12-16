import { useLocale } from "../../i18n/use_locale"
import type { QuantumBackendHealth, QuantumBackendHealthStatus } from "../../types/quantum.type"
import styles from "./Quantum.module.css"
import { formatMetricNumber, formatTimestamp } from "./quantum_format"
import { useQuantumText } from "./quantum_text"

function statusClass(status: QuantumBackendHealthStatus): string {
  if (status === "HEALTHY") {
    return `${styles.badge} ${styles.badgeHealthy}`
  }

  if (status === "DEGRADED") {
    return `${styles.badge} ${styles.badgeDegraded}`
  }

  return `${styles.badge} ${styles.badgeUnavailable}`
}

function QuantumHealthTable({
  backends,
  pending
}: {
  backends: readonly QuantumBackendHealth[] | undefined
  pending: boolean
}) {
  const text = useQuantumText()
  const locale = useLocale()

  return (
    <section className={styles.card} aria-labelledby="quantum-health-title" aria-busy={pending}>
      <div className={styles.cardHeader}>
        <h2 id="quantum-health-title" className={styles.sectionHeading}>
          {text["quantum.health.title"]}
        </h2>
      </div>
      {pending ? (
        <p className={styles.listState}>{text["quantum.health.loading"]}</p>
      ) : backends === undefined || backends.length === 0 ? (
        <p className={styles.listState}>{text["quantum.health.empty"]}</p>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">{text["quantum.health.backend"]}</th>
                <th scope="col">{text["quantum.health.status"]}</th>
                <th scope="col">{text["quantum.health.chsh"]}</th>
                <th scope="col">{text["quantum.health.bell"]}</th>
                <th scope="col">{text["quantum.health.probed"]}</th>
              </tr>
            </thead>
            <tbody>
              {backends.map((backend) => (
                <tr key={backend.backendClassId}>
                  <td className={styles.monoCell}>{backend.backendClassId}</td>
                  <td>
                    <span className={statusClass(backend.status)}>
                      {text[`quantum.health.status.${backend.status}`]}
                    </span>
                  </td>
                  <td className={styles.monoCell}>{formatMetricNumber(backend.latestChshS, locale, 4)}</td>
                  <td className={styles.monoCell}>{formatMetricNumber(backend.latestBellFidelity, locale, 4)}</td>
                  <td className={styles.monoCell}>{formatTimestamp(backend.lastProbedAt, locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export { QuantumHealthTable }
