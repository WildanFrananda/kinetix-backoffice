import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { BffError } from "../../api/bff_error"
import { bffFetch } from "../../api/bff_fetch"
import {
  matchingShadowSnapshotCall,
  previewQuantumQuoteCall,
  submitQuantumJobCall,
  warehouseShadowSnapshotCall
} from "../../api/calls/quantum_calls"
import { formatText } from "../../i18n/format_text"
import { useLocale } from "../../i18n/use_locale"
import type {
  QuantumExecutionTarget,
  QuantumJob,
  QuantumQuotePreview,
  QuantumWorkloadType
} from "../../types/quantum.type"
import { Button } from "../../ui/Button"
import { Notice } from "../../ui/Notice"
import styles from "./Quantum.module.css"
import { QuantumQuoteDialog } from "./QuantumQuoteDialog"
import { quantumBudgetKey, quantumHealthKey, quantumJobsKey } from "./quantum_queries"
import { useQuantumText } from "./quantum_text"

const WORKLOADS: readonly QuantumWorkloadType[] = [
  "CALIBRATION_PROBE",
  "FAIR_TIE_BREAKER",
  "GROVER_PROMO_SEARCH",
  "WAREHOUSE_WAVE_QAOA",
  "MATCHING_DISPATCH_QAOA"
]

const QPU_BACKENDS: readonly string[] = ["iqm:garnet", "aqt:ibex-q1", "rigetti:cepheus-1-108q"]

function describeError(error: unknown): string {
  if (error instanceof BffError) {
    if (error.failure.kind === "refused" && error.failure.message !== null) {
      return error.failure.message
    }

    return error.failure.kind
  }

  return error instanceof Error ? error.message : "Request failed"
}

type ShadowState =
  | { kind: "loaded"; summary: string; payload: Readonly<Record<string, unknown>> }
  | { kind: "insufficient"; reason: string }

function supportsShadowFeed(workload: QuantumWorkloadType): boolean {
  return workload === "WAREHOUSE_WAVE_QAOA" || workload === "MATCHING_DISPATCH_QAOA"
}

function QuantumJobForm({ onDone, onCancel }: { onDone: (job: QuantumJob) => void; onCancel: () => void }) {
  const text = useQuantumText()
  const locale = useLocale()
  const numbers = new Intl.NumberFormat(locale)
  const queryClient = useQueryClient()
  const [workloadType, setWorkloadType] = useState<QuantumWorkloadType>("CALIBRATION_PROBE")
  const [executionTarget, setExecutionTarget] = useState<QuantumExecutionTarget>("LOCAL_SIM")
  const [backendClassId, setBackendClassId] = useState("iqm:garnet")
  const [shotsInput, setShotsInput] = useState("256")
  const [maxCreditsInput, setMaxCreditsInput] = useState("1500")
  const [quote, setQuote] = useState<QuantumQuotePreview | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [shadowState, setShadowState] = useState<ShadowState | null>(null)

  const activePayload: Readonly<Record<string, unknown>> = shadowState?.kind === "loaded" ? shadowState.payload : {}

  const shadowMutation = useMutation({
    mutationFn: async (workload: QuantumWorkloadType): Promise<ShadowState> => {
      if (workload === "WAREHOUSE_WAVE_QAOA") {
        const snapshot = await bffFetch(warehouseShadowSnapshotCall(6))
        if (!snapshot.sufficientForQaoa || snapshot.payload === null) {
          return { kind: "insufficient", reason: snapshot.reason }
        }

        return {
          kind: "loaded",
          summary: formatText(text["quantum.form.shadowLoadedWarehouse"], {
            captured: numbers.format(snapshot.capturedTasksCount),
            total: numbers.format(snapshot.totalPendingTasks)
          }),
          payload: snapshot.payload
        }
      }

      const snapshot = await bffFetch(matchingShadowSnapshotCall(3, 3))
      if (!snapshot.sufficientForQaoa || snapshot.payload === null) {
        return { kind: "insufficient", reason: snapshot.reason }
      }

      return {
        kind: "loaded",
        summary: formatText(text["quantum.form.shadowLoadedMatching"], {
          orders: numbers.format(snapshot.capturedOrdersCount),
          couriers: numbers.format(snapshot.capturedCouriersCount),
          totalOrders: numbers.format(snapshot.totalPendingOrders),
          totalCouriers: numbers.format(snapshot.totalOnlineCouriers)
        }),
        payload: snapshot.payload
      }
    },
    onSuccess: (next) => {
      setErrorMessage(null)
      setShadowState(next)
    },
    onError: (error) => {
      setErrorMessage(describeError(error))
    }
  })

  const quoteMutation = useMutation({
    mutationFn: () =>
      bffFetch(
        previewQuantumQuoteCall({
          workloadType,
          executionTarget: "REAL_QPU",
          backendClassId,
          shots: Math.max(1, Number.parseInt(shotsInput, 10) || 256),
          maxMillicreditsLimit: Math.max(0, Number.parseInt(maxCreditsInput, 10) || 1500),
          anonymizedPayload: activePayload
        })
      ),
    onSuccess: (preview) => {
      setErrorMessage(null)
      setQuote(preview)
    },
    onError: (error) => {
      setErrorMessage(describeError(error))
    }
  })

  const submitMutation = useMutation({
    mutationFn: (confirmQuote: boolean) =>
      bffFetch(
        submitQuantumJobCall({
          idempotencyKey: `backoffice-${crypto.randomUUID()}`,
          workloadType,
          executionTarget,
          backendClassId: executionTarget === "LOCAL_SIM" ? "local:qdk" : backendClassId,
          shots: Math.max(1, Number.parseInt(shotsInput, 10) || 256),
          maxMillicreditsLimit:
            executionTarget === "LOCAL_SIM" ? 0 : Math.max(0, Number.parseInt(maxCreditsInput, 10) || 1500),
          confirmQuote,
          anonymizedPayload: activePayload
        })
      ),
    onSuccess: async (job) => {
      setQuote(null)
      setErrorMessage(null)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: quantumJobsKey }),
        queryClient.invalidateQueries({ queryKey: quantumBudgetKey }),
        queryClient.invalidateQueries({ queryKey: quantumHealthKey })
      ])

      onDone(job)
    },
    onError: (error) => {
      setErrorMessage(describeError(error))
    }
  })

  function handleWorkloadChange(next: QuantumWorkloadType): void {
    setWorkloadType(next)
    setShadowState(null)
    setErrorMessage(null)
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    setErrorMessage(null)

    if (executionTarget === "LOCAL_SIM") {
      submitMutation.mutate(false)
      return
    }

    quoteMutation.mutate()
  }

  const busy = submitMutation.isPending || quoteMutation.isPending || shadowMutation.isPending

  return (
    <>
      <form className={styles.form} onSubmit={handleSubmit}>
        <h3 className={styles.formHeading}>{text["quantum.form.title"]}</h3>
        <p className={styles.formLead}>{text["quantum.form.lead"]}</p>

        {errorMessage !== null && quote === null ? <Notice tone="problem">{errorMessage}</Notice> : null}

        <div className={styles.field}>
          <label className={styles.fieldLabel} htmlFor="quantum-workload">
            {text["quantum.form.workload"]}
          </label>
          <select
            id="quantum-workload"
            className={styles.select}
            value={workloadType}
            disabled={busy}
            onChange={(event) => handleWorkloadChange(event.target.value as QuantumWorkloadType)}
          >
            {WORKLOADS.map((item) => (
              <option key={item} value={item}>
                {text[`quantum.workload.${item}`]}
              </option>
            ))}
          </select>
        </div>

        {supportsShadowFeed(workloadType) ? (
          <section className={styles.shadowBox} aria-label={text["quantum.form.shadowTitle"]}>
            <span className={styles.sectionHeading}>{text["quantum.form.shadowTitle"]}</span>
            <p className={styles.fieldHint}>{text["quantum.form.shadowHint"]}</p>
            <div className={styles.shadowActions}>
              <Button variant="secondary" isDisabled={busy} onPress={() => shadowMutation.mutate(workloadType)}>
                {shadowMutation.isPending ? text["quantum.form.shadowLoading"] : text["quantum.form.shadowLoad"]}
              </Button>
              {shadowState !== null ? (
                <Button variant="secondary" isDisabled={busy} onPress={() => setShadowState(null)}>
                  {text["quantum.form.shadowClear"]}
                </Button>
              ) : null}
            </div>
            {shadowState?.kind === "insufficient" ? <Notice tone="info">{shadowState.reason}</Notice> : null}
            {shadowState?.kind === "loaded" ? (
              <>
                <Notice tone="info">{shadowState.summary}</Notice>
                <span className={styles.fieldLabel}>{text["quantum.form.shadowPayloadLabel"]}</span>
                <pre className={styles.metricsCode}>{JSON.stringify(shadowState.payload, null, 2)}</pre>
              </>
            ) : null}
          </section>
        ) : null}

        <div className={styles.field}>
          <label className={styles.fieldLabel} htmlFor="quantum-target">
            {text["quantum.form.target"]}
          </label>
          <select
            id="quantum-target"
            className={styles.select}
            value={executionTarget}
            disabled={busy}
            onChange={(event) => setExecutionTarget(event.target.value as QuantumExecutionTarget)}
          >
            <option value="LOCAL_SIM">{text["quantum.form.target.LOCAL_SIM"]}</option>
            <option value="REAL_QPU">{text["quantum.form.target.REAL_QPU"]}</option>
          </select>
        </div>

        {executionTarget === "REAL_QPU" ? (
          <>
            <div className={styles.field}>
              <label className={styles.fieldLabel} htmlFor="quantum-backend">
                {text["quantum.form.backend"]}
              </label>
              <select
                id="quantum-backend"
                className={styles.select}
                value={backendClassId}
                disabled={busy}
                onChange={(event) => setBackendClassId(event.target.value)}
              >
                {QPU_BACKENDS.map((backend) => (
                  <option key={backend} value={backend}>
                    {backend}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.field}>
              <label className={styles.fieldLabel} htmlFor="quantum-max-credits">
                {text["quantum.form.maxCredits"]}
              </label>
              <input
                id="quantum-max-credits"
                className={styles.input}
                type="number"
                min={100}
                step={100}
                value={maxCreditsInput}
                disabled={busy}
                onChange={(event) => setMaxCreditsInput(event.target.value)}
              />
              <p className={styles.fieldHint}>{text["quantum.form.maxCreditsHint"]}</p>
            </div>
          </>
        ) : null}

        <div className={styles.field}>
          <label className={styles.fieldLabel} htmlFor="quantum-shots">
            {text["quantum.form.shots"]}
          </label>
          <input
            id="quantum-shots"
            className={styles.input}
            type="number"
            min={16}
            max={4096}
            step={16}
            value={shotsInput}
            disabled={busy}
            onChange={(event) => setShotsInput(event.target.value)}
          />
        </div>

        <div className={styles.formActions}>
          <Button type="submit" isDisabled={busy}>
            {executionTarget === "LOCAL_SIM"
              ? submitMutation.isPending
                ? text["quantum.form.submitting"]
                : text["quantum.form.submitLocal"]
              : quoteMutation.isPending
                ? text["quantum.form.quoting"]
                : text["quantum.form.previewQuote"]}
          </Button>
          <Button variant="secondary" isDisabled={busy} onPress={onCancel}>
            {text["quantum.form.cancel"]}
          </Button>
        </div>
      </form>

      <QuantumQuoteDialog
        quote={quote}
        submitting={submitMutation.isPending}
        errorMessage={errorMessage}
        onConfirm={() => submitMutation.mutate(true)}
        onClose={() => {
          setQuote(null)
          setErrorMessage(null)
        }}
      />
    </>
  )
}

export { QuantumJobForm }
