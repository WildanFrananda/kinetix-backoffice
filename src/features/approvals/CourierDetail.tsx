import { formatText } from "../../i18n/format_text"
import { useLocale } from "../../i18n/use_locale"
import type { CourierApplication } from "../../types/courier_application.type"
import type { DecisionKind } from "../../types/decision_kind.type"
import { Moped } from "../../ui/icons/Moped"
import { RelativeTime } from "../../ui/RelativeTime"
import { StatusTag } from "../../ui/StatusTag"
import { ApplicantContact } from "./ApplicantContact"
import styles from "./Approvals.module.css"
import { useApprovalsText } from "./approvals_text"
import { DecisionActions } from "./DecisionActions"
import { FieldList } from "./FieldList"
import { statusLabel, statusTone } from "./status_tone"

function CourierDetail({
  application,
  onAsk
}: {
  application: CourierApplication
  onAsk: (kind: DecisionKind) => void
}) {
  const text = useApprovalsText()
  const locale = useLocale()
  const decidedAt = application.status === "rejected" ? application.rejectedAt : application.approvedAt

  return (
    <article className={styles.detail} aria-labelledby="application-title">
      <header className={styles.detailHead}>
        <p className={styles.detailKicker}>
          <span>{formatText(text["approvals.couriers.kicker"], { number: String(application.applicationId) })}</span>
          <StatusTag tone={statusTone(application.status)}>{text[statusLabel[application.status]]}</StatusTag>
        </p>
        <h2 id="application-title" className={styles.detailTitle}>
          {application.email}
        </h2>
        <p className={styles.detailLead}>
          {text["approvals.field.filed"]} <RelativeTime instant={application.filedAt} />
        </p>
      </header>
      <section className={styles.section} aria-labelledby="fleet-title">
        <h3 id="fleet-title" className={styles.sectionTitle}>
          <Moped aria-hidden="true" />
          {text["approvals.section.fleet"]}
        </h3>
        <FieldList
          fields={[
            {
              label: text["approvals.field.vehiclePlate"],
              value: application.vehiclePlate ?? "—",
              mono: true
            },
            {
              label: text["approvals.field.capacity"],
              value:
                application.capacityKg > 0
                  ? formatText(text["approvals.field.capacityValue"], {
                      kg: new Intl.NumberFormat(locale).format(application.capacityKg)
                    })
                  : "—"
            },
            {
              label: text["approvals.field.filedAt"],
              value: new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(
                application.filedAt
              )
            }
          ]}
        />
      </section>
      <ApplicantContact userId={application.userId} email={application.email} principalId={application.principalId} />
      {application.status === "pending" ? (
        <DecisionActions canReject onAsk={onAsk} />
      ) : (
        <p className={styles.decided}>
          {application.status === "rejected"
            ? text["approvals.decided.rejectedCourier"]
            : text["approvals.decided.approved"]}{" "}
          {decidedAt === null ? null : <RelativeTime instant={decidedAt} />}
        </p>
      )}
    </article>
  )
}

export { CourierDetail }
