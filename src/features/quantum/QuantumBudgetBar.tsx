import { formatText } from "../../i18n/format_text"
import { useLocale } from "../../i18n/use_locale"
import type { QuantumBudget } from "../../types/quantum.type"
import styles from "./Quantum.module.css"
import { formatSparkCredits } from "./quantum_format"
import { useQuantumText } from "./quantum_text"

function QuantumBudgetBar({ budget, pending }: { budget: QuantumBudget | undefined; pending: boolean }) {
  const text = useQuantumText()
  const locale = useLocale()

  if (pending || budget === undefined) {
    return (
      <section className={styles.card} aria-labelledby="quantum-budget-title" aria-busy={pending}>
        <div className={styles.cardHeader}>
          <h2 id="quantum-budget-title" className={styles.sectionHeading}>
            {text["quantum.budget.title"]}
          </h2>
        </div>
        <p className={styles.listState}>{text["quantum.budget.loading"]}</p>
      </section>
    )
  }

  const used = budget.millicreditsSpent + budget.millicreditsReserved
  const ratio =
    budget.millicreditsAllocated > 0 ? Math.min(100, Math.round((used / budget.millicreditsAllocated) * 100)) : 0

  return (
    <section className={styles.card} aria-labelledby="quantum-budget-title">
      <div className={styles.cardHeader}>
        <h2 id="quantum-budget-title" className={styles.sectionHeading}>
          {text["quantum.budget.title"]}
        </h2>
        <span className={styles.windowTag}>
          {formatText(text["quantum.budget.window"], { windowId: budget.windowId })}
        </span>
      </div>
      <div
        className={styles.progressTrack}
        role="progressbar"
        aria-label={text["quantum.budget.progressLabel"]}
        aria-valuemin={0}
        aria-valuemax={budget.millicreditsAllocated}
        aria-valuenow={used}
      >
        <div className={styles.progressFill} style={{ width: `${ratio}%` }} />
      </div>
      <dl className={styles.budgetFigures}>
        <div className={styles.figureItem}>
          <dt className={styles.figureLabel}>{text["quantum.budget.remaining"]}</dt>
          <dd className={styles.figureValue}>{formatSparkCredits(budget.millicreditsRemaining, locale)}</dd>
        </div>
        <div className={styles.figureItem}>
          <dt className={styles.figureLabel}>{text["quantum.budget.spent"]}</dt>
          <dd className={styles.figureValue}>{formatSparkCredits(budget.millicreditsSpent, locale)}</dd>
        </div>
        <div className={styles.figureItem}>
          <dt className={styles.figureLabel}>{text["quantum.budget.reserved"]}</dt>
          <dd className={styles.figureValue}>{formatSparkCredits(budget.millicreditsReserved, locale)}</dd>
        </div>
        <div className={styles.figureItem}>
          <dt className={styles.figureLabel}>{text["quantum.budget.allocated"]}</dt>
          <dd className={styles.figureValue}>{formatSparkCredits(budget.millicreditsAllocated, locale)}</dd>
        </div>
        <div className={styles.figureItem}>
          <dt className={styles.figureLabel}>{text["quantum.budget.perJobCap"]}</dt>
          <dd className={styles.figureValue}>{formatSparkCredits(budget.maxMillicreditsPerJob, locale)}</dd>
        </div>
      </dl>
    </section>
  )
}

export { QuantumBudgetBar }
