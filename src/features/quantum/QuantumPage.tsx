import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { m } from "motion/react"
import { useState } from "react"
import { Button as IconButton, ListBox, ListBoxItem } from "react-aria-components"
import { BffError } from "../../api/bff_error"
import { bffFetch } from "../../api/bff_fetch"
import { reconcileQuantumJobsCall } from "../../api/calls/quantum_calls"
import { formatText } from "../../i18n/format_text"
import { useLocale } from "../../i18n/use_locale"
import type { QuantumJob, QuantumSearch } from "../../types/quantum.type"
import { Button } from "../../ui/Button"
import { ArrowClockwise } from "../../ui/icons/ArrowClockwise"
import { Atom } from "../../ui/icons/Atom"
import { Plus } from "../../ui/icons/Plus"
import { KeyHints } from "../../ui/KeyHints"
import { enter } from "../../ui/motion/motion_presets"
import { Notice } from "../../ui/Notice"
import { PageHeader } from "../../ui/PageHeader"
import { PanelProblem } from "../../ui/PanelProblem"
import { usePageKeys } from "../../ui/use_page_keys"
import styles from "./Quantum.module.css"
import { QuantumBudgetBar } from "./QuantumBudgetBar"
import { QuantumHealthTable } from "./QuantumHealthTable"
import { QuantumJobDetail } from "./QuantumJobDetail"
import { QuantumJobForm } from "./QuantumJobForm"
import { formatSparkCredits, workloadLabel } from "./quantum_format"
import {
  quantumBudgetKey,
  quantumBudgetQuery,
  quantumHealthQuery,
  quantumJobsKey,
  quantumJobsQuery
} from "./quantum_queries"
import { useQuantumText } from "./quantum_text"

function QuantumPage({ search, onSearch }: { search: QuantumSearch; onSearch: (next: QuantumSearch) => void }) {
  const text = useQuantumText()
  const locale = useLocale()
  const queryClient = useQueryClient()
  const numbers = new Intl.NumberFormat(locale)
  const budget = useQuery(quantumBudgetQuery())
  const health = useQuery(quantumHealthQuery())
  const jobsQuery = useQuery(quantumJobsQuery())
  const [banner, setBanner] = useState<string | null>(null)

  const jobs = jobsQuery.data?.jobs ?? []
  const creating = search.creating === true
  const selected = creating ? null : (jobs.find((job) => job.jobId === search.selected) ?? null)

  const reconcileMutation = useMutation({
    mutationFn: () => bffFetch(reconcileQuantumJobsCall(20)),
    onSuccess: async (result) => {
      setBanner(
        formatText(text["quantum.notice.reconciled"], {
          reconciled: numbers.format(result.reconciledCount),
          stillUnknown: numbers.format(result.stillUnknownCount)
        })
      )

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: quantumJobsKey }),
        queryClient.invalidateQueries({ queryKey: quantumBudgetKey })
      ])
    }
  })

  function step(by: number): void {
    if (jobs.length === 0) {
      return
    }

    const at = jobs.findIndex((job) => job.jobId === selected?.jobId)
    const next = jobs[at === -1 ? (by > 0 ? 0 : jobs.length - 1) : (at + by + jobs.length) % jobs.length]
    if (next !== undefined) {
      setBanner(null)
      onSearch({ selected: next.jobId })
    }
  }

  usePageKeys(
    {
      j: () => step(1),
      k: () => step(-1),
      n: () => {
        setBanner(null)
        onSearch({ creating: true })
      }
    },
    jobsQuery.data !== undefined
  )

  function handleJobDone(job: QuantumJob): void {
    setBanner(
      formatText(text["quantum.notice.submitted"], {
        workload: workloadLabel(text, job.workloadType),
        target: job.executionTarget,
        status: job.status
      })
    )

    onSearch({ selected: job.jobId })
  }

  function refreshAll(): void {
    void budget.refetch()
    void health.refetch()
    void jobsQuery.refetch()
  }

  function renderJobList() {
    if (jobsQuery.isPending) {
      return (
        <p className={styles.listState} aria-busy="true">
          {text["quantum.jobs.loading"]}
        </p>
      )
    }

    if (jobsQuery.isError && jobsQuery.data === undefined) {
      return (
        <PanelProblem
          failure={jobsQuery.error instanceof BffError ? jobsQuery.error.failure : null}
          onRetry={() => void jobsQuery.refetch()}
        />
      )
    }

    if (jobs.length === 0) {
      return <p className={styles.listState}>{text["quantum.jobs.empty"]}</p>
    }

    return (
      <ListBox
        className={styles.list}
        aria-label={text["quantum.jobs.title"]}
        selectionMode="single"
        selectedKeys={selected === null ? [] : [selected.jobId]}
        onSelectionChange={(keys) => {
          if (keys === "all") {
            return
          }

          const first = keys.values().next().value
          if (typeof first === "string") {
            setBanner(null)
            onSearch({ selected: first })
          }
        }}
      >
        {jobs.map((job) => (
          <ListBoxItem
            key={job.jobId}
            id={job.jobId}
            className={styles.item}
            textValue={`${workloadLabel(text, job.workloadType)} ${job.backendClassId}`}
          >
            <span className={styles.itemTitle}>{workloadLabel(text, job.workloadType)}</span>
            <span className={styles.badge}>{job.status}</span>
            <span className={styles.itemMeta}>
              {job.executionTarget} · {job.backendClassId} · {job.numQubits}q ·{" "}
              {formatSparkCredits(job.spentMillicredits, locale)}
            </span>
          </ListBoxItem>
        ))}
      </ListBox>
    )
  }

  function renderDetail() {
    if (creating) {
      return (
        <m.div key="new" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={enter}>
          <QuantumJobForm onDone={handleJobDone} onCancel={() => onSearch({})} />
        </m.div>
      )
    }

    if (selected !== null) {
      return (
        <m.div key={selected.jobId} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={enter}>
          <QuantumJobDetail job={selected} />
        </m.div>
      )
    }

    return (
      <div className={styles.idle}>
        <Atom aria-hidden="true" size={28} />
        <p className={styles.idleTitle}>{text["quantum.idle.title"]}</p>
        <p className={styles.idleBody}>{text["quantum.idle.body"]}</p>
      </div>
    )
  }

  return (
    <>
      <PageHeader
        eyebrow={text["quantum.eyebrow"]}
        title={text["quantum.title"]}
        lead={text["quantum.lead"]}
        actions={
          <div className={styles.headerActions}>
            <Button
              variant="secondary"
              isDisabled={reconcileMutation.isPending}
              onPress={() => reconcileMutation.mutate()}
            >
              {reconcileMutation.isPending ? text["quantum.reconciling"] : text["quantum.reconcile"]}
            </Button>
            <Button
              isDisabled={creating}
              onPress={() => {
                setBanner(null)
                onSearch({ creating: true })
              }}
            >
              <Plus aria-hidden="true" />
              {text["quantum.new"]}
            </Button>
          </div>
        }
      />

      <div className={styles.summaryGrid}>
        <QuantumBudgetBar budget={budget.data} pending={budget.isPending} />
        <QuantumHealthTable backends={health.data?.backends} pending={health.isPending} />
      </div>

      {jobs.length === 0 ? null : (
        <KeyHints
          label={text["quantum.keys.label"]}
          hints={[
            { keys: ["J", "K"], label: text["quantum.keys.move"] },
            { keys: ["N"], label: text["quantum.keys.new"] }
          ]}
        />
      )}

      <div className={styles.workspace}>
        <section className={styles.listColumn} aria-labelledby="quantum-jobs-title" aria-busy={jobsQuery.isFetching}>
          <div className={styles.listHead}>
            <h2 id="quantum-jobs-title" className={styles.listTitle}>
              {text["quantum.jobs.title"]}
              {jobsQuery.data === undefined ? null : (
                <span className={styles.count}>
                  {formatText(text["quantum.jobs.count"], { count: numbers.format(jobs.length) })}
                </span>
              )}
            </h2>
            <IconButton className={styles.refresh} aria-label={text["quantum.refresh"]} onPress={refreshAll}>
              <ArrowClockwise aria-hidden="true" />
            </IconButton>
          </div>
          {renderJobList()}
        </section>

        <div className={styles.detailColumn}>
          {banner === null ? null : (
            <m.div
              key={banner}
              className={styles.notice}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={enter}
            >
              <Notice tone="info">{banner}</Notice>
            </m.div>
          )}
          {renderDetail()}
        </div>
      </div>
    </>
  )
}

export { QuantumPage }
