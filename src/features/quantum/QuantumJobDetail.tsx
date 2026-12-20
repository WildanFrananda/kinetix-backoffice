import { quantumArtifactUrl } from "../../api/calls/quantum_calls"
import { formatText } from "../../i18n/format_text"
import { useLocale } from "../../i18n/use_locale"
import type { QuantumJob } from "../../types/quantum.type"
import { DownloadSimple } from "../../ui/icons/DownloadSimple"
import { Notice } from "../../ui/Notice"
import styles from "./Quantum.module.css"
import { flattenScalarMetrics, formatSparkCredits, formatTimestamp, workloadLabel } from "./quantum_format"
import { useQuantumText } from "./quantum_text"

function QuantumJobDetail({ job }: { job: QuantumJob }) {
  const text = useQuantumText()
  const locale = useLocale()
  const title = workloadLabel(text, job.workloadType)
  const scalarMetrics = flattenScalarMetrics(job.metrics)

  return (
    <article className={styles.detailArticle} aria-label={title}>
      <header className={styles.detailHeader}>
        <h3 className={styles.detailHeading}>{title}</h3>
        <span className={styles.badge}>{job.status}</span>
      </header>

      {job.errorMessage.length > 0 ? (
        <Notice tone="problem">
          <strong>{text["quantum.detail.errorTitle"]}:</strong> {job.errorCode} — {job.errorMessage}
        </Notice>
      ) : null}

      <dl className={styles.metaGrid}>
        <div className={styles.metaRow}>
          <dt className={styles.metaTerm}>{text["quantum.detail.target"]}</dt>
          <dd className={styles.metaValue}>{job.executionTarget}</dd>
        </div>
        <div className={styles.metaRow}>
          <dt className={styles.metaTerm}>{text["quantum.detail.backend"]}</dt>
          <dd className={styles.metaValue}>{job.backendClassId}</dd>
        </div>
        <div className={styles.metaRow}>
          <dt className={styles.metaTerm}>{text["quantum.detail.qubits"]}</dt>
          <dd className={styles.metaValue}>{job.numQubits}</dd>
        </div>
        <div className={styles.metaRow}>
          <dt className={styles.metaTerm}>{text["quantum.detail.shots"]}</dt>
          <dd className={styles.metaValue}>{job.shots}</dd>
        </div>
        <div className={styles.metaRow}>
          <dt className={styles.metaTerm}>{text["quantum.detail.credits"]}</dt>
          <dd className={styles.metaValue}>
            {formatSparkCredits(job.quotedMillicredits, locale)} / {formatSparkCredits(job.spentMillicredits, locale)}
          </dd>
        </div>
        <div className={styles.metaRow}>
          <dt className={styles.metaTerm}>{text["quantum.detail.openquantumId"]}</dt>
          <dd className={styles.metaValue}>{job.openquantumJobId ?? "—"}</dd>
        </div>
        <div className={styles.metaRow}>
          <dt className={styles.metaTerm}>{text["quantum.detail.sha256"]}</dt>
          <dd className={styles.metaValue}>{job.qsSha256 || "—"}</dd>
        </div>
        <div className={styles.metaRow}>
          <dt className={styles.metaTerm}>{text["quantum.detail.requestedBy"]}</dt>
          <dd className={styles.metaValue}>{job.requestedBy}</dd>
        </div>
        <div className={styles.metaRow}>
          <dt className={styles.metaTerm}>{text["quantum.detail.createdAt"]}</dt>
          <dd className={styles.metaValue}>{formatTimestamp(job.createdAt, locale)}</dd>
        </div>
      </dl>

      <section className={styles.metricsBox} aria-labelledby="quantum-metrics-title">
        <h4 id="quantum-metrics-title" className={styles.sectionHeading}>
          {text["quantum.detail.metricsTitle"]}
        </h4>
        {scalarMetrics.length > 0 ? (
          <dl className={styles.metaGrid}>
            {scalarMetrics.map(([key, value]) => (
              <div key={key} className={styles.metaRow}>
                <dt className={styles.metaTerm}>{key}</dt>
                <dd className={styles.metaValue}>{value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        <pre className={styles.metricsCode}>{JSON.stringify(job.metrics, null, 2)}</pre>
      </section>

      <section aria-labelledby="quantum-artifacts-title">
        <h4 id="quantum-artifacts-title" className={styles.sectionHeading}>
          {text["quantum.detail.artifactsTitle"]}
        </h4>
        {job.availableArtifacts.length === 0 ? (
          <p className={styles.listState}>{text["quantum.detail.noArtifacts"]}</p>
        ) : (
          <div className={styles.artifactsRow}>
            {job.availableArtifacts.map((name) => (
              <a key={name} className={styles.artifactLink} href={quantumArtifactUrl(job.jobId, name)} download={name}>
                <DownloadSimple aria-hidden="true" size={14} />
                {formatText(text["quantum.detail.download"], { name })}
              </a>
            ))}
          </div>
        )}
      </section>
    </article>
  )
}

export { QuantumJobDetail }
