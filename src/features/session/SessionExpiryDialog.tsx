import { Dialog, Heading, Modal, ModalOverlay } from "react-aria-components"
import { failureText } from "../../i18n/failure_text"
import { formatDuration } from "../../i18n/format_duration"
import { formatText } from "../../i18n/format_text"
import { useText } from "../../i18n/use_text"
import type { BffFailure } from "../../types/bff_failure.type"
import { Button } from "../../ui/Button"
import { Notice } from "../../ui/Notice"
import styles from "./SessionWatch.module.css"

function SessionExpiryDialog({
  isOpen,
  remainingMs,
  stayFailure,
  staying,
  signingOut,
  onStay,
  onSignOut
}: {
  isOpen: boolean
  remainingMs: number
  stayFailure: BffFailure | null
  staying: boolean
  signingOut: boolean
  onStay: () => void
  onSignOut: () => void
}) {
  const text = useText()

  return (
    <ModalOverlay isOpen={isOpen} isDismissable={false} className={styles.overlay}>
      <Modal>
        <Dialog role="alertdialog" className={styles.dialog}>
          <Heading slot="title" className={styles.title}>
            {text["expiry.title"]}
          </Heading>
          <p className={styles.body}>{formatText(text["expiry.body"], { time: formatDuration(remainingMs) })}</p>
          {stayFailure === null ? null : <Notice tone="problem">{failureText(stayFailure, text)}</Notice>}
          <div className={styles.actions}>
            <Button isDisabled={staying} onPress={onStay}>
              {text["expiry.stay"]}
            </Button>
            <Button variant="secondary" isDisabled={signingOut} onPress={onSignOut}>
              {text["expiry.signOut"]}
            </Button>
          </div>
        </Dialog>
      </Modal>
    </ModalOverlay>
  )
}

export { SessionExpiryDialog }
