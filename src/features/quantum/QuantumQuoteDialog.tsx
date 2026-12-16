import { Dialog, Heading, Modal, ModalOverlay } from "react-aria-components"
import { useLocale } from "../../i18n/use_locale"
import type { QuantumQuotePreview } from "../../types/quantum.type"
import { Button } from "../../ui/Button"
import { Notice } from "../../ui/Notice"
import styles from "./Quantum.module.css"
import { formatSparkCredits } from "./quantum_format"
import { useQuantumText } from "./quantum_text"

function QuantumQuoteDialog({
  quote,
  submitting,
  errorMessage,
  onConfirm,
  onClose
}: {
  quote: QuantumQuotePreview | null
  submitting: boolean
  errorMessage: string | null
  onConfirm: () => void
  onClose: () => void
}) {
  const text = useQuantumText()
  const locale = useLocale()

  return (
    <ModalOverlay
      isOpen={quote !== null}
      isDismissable={!submitting}
      isKeyboardDismissDisabled={submitting}
      onOpenChange={(open) => {
        if (!open) {
          onClose()
        }
      }}
      className={styles.overlay}
    >
      <Modal className={styles.modal}>
        <Dialog role="alertdialog" className={styles.dialog}>
          <Heading slot="title" className={styles.dialogTitle}>
            {text["quantum.quote.title"]}
          </Heading>
          <p className={styles.dialogBody}>{text["quantum.quote.lead"]}</p>
          {quote === null ? null : (
            <dl className={styles.metaGrid}>
              <div className={styles.metaRow}>
                <dt className={styles.metaTerm}>{text["quantum.quote.backend"]}</dt>
                <dd className={styles.metaValue}>{quote.backendClassId}</dd>
              </div>
              <div className={styles.metaRow}>
                <dt className={styles.metaTerm}>{text["quantum.quote.circuits"]}</dt>
                <dd className={styles.metaValue}>{quote.circuitsCount}</dd>
              </div>
              <div className={styles.metaRow}>
                <dt className={styles.metaTerm}>{text["quantum.quote.plan"]}</dt>
                <dd className={styles.metaValue}>
                  {quote.planName} · {quote.priorityName}
                </dd>
              </div>
              <div className={styles.metaRow}>
                <dt className={styles.metaTerm}>{text["quantum.quote.cost"]}</dt>
                <dd className={styles.metaValue}>{formatSparkCredits(quote.quotedMillicredits, locale)}</dd>
              </div>
              <div className={styles.metaRow}>
                <dt className={styles.metaTerm}>{text["quantum.quote.remaining"]}</dt>
                <dd className={styles.metaValue}>{formatSparkCredits(quote.windowRemainingMillicredits, locale)}</dd>
              </div>
            </dl>
          )}
          {quote !== null && !quote.withinBudget ? (
            <Notice tone="problem">
              {text["quantum.quote.blocked"]} ({quote.reason})
            </Notice>
          ) : null}
          {errorMessage === null ? null : <Notice tone="problem">{errorMessage}</Notice>}
          <div className={styles.dialogActions}>
            <Button
              variant="secondary"
              isDisabled={submitting || quote === null || !quote.withinBudget}
              onPress={onConfirm}
            >
              {submitting ? text["quantum.quote.submitting"] : text["quantum.quote.confirm"]}
            </Button>
            <Button variant="primary" isDisabled={submitting} autoFocus onPress={onClose}>
              {text["quantum.quote.cancel"]}
            </Button>
          </div>
        </Dialog>
      </Modal>
    </ModalOverlay>
  )
}

export { QuantumQuoteDialog }
