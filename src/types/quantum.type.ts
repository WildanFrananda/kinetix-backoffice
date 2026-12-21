import type en from "../catalogue/quantum/en.json"
import type { Catalogue } from "./catalogue.type"

type QuantumWorkloadType =
  | "CALIBRATION_PROBE"
  | "FAIR_TIE_BREAKER"
  | "GROVER_PROMO_SEARCH"
  | "WAREHOUSE_WAVE_QAOA"
  | "MATCHING_DISPATCH_QAOA"

type QuantumExecutionTarget = "LOCAL_SIM" | "REAL_QPU"

type QuantumJobStatus =
  | "PENDING"
  | "OPTIMIZING_LOCAL"
  | "QUOTED"
  | "SUBMITTED"
  | "RUNNING_ON_QPU"
  | "COMPLETED"
  | "FAILED"
  | "BUDGET_EXCEEDED"
  | "SUBMIT_UNKNOWN"

type QuantumBackendHealthStatus = "HEALTHY" | "DEGRADED" | "UNAVAILABLE"

type QuantumBudget = {
  windowId: string
  windowStart: string
  windowEnd: string
  millicreditsAllocated: number
  millicreditsReserved: number
  millicreditsSpent: number
  millicreditsRemaining: number
  maxMillicreditsPerJob: number
}

type QuantumBackendHealth = {
  backendClassId: string
  status: QuantumBackendHealthStatus
  latestChshS: number | null
  latestBellFidelity: number | null
  lastProbedAt: string
  lastJobId: string
}

type QuantumBackendHealthListing = {
  backends: readonly QuantumBackendHealth[]
}

type QuantumJob = {
  jobId: string
  idempotencyKey: string
  workloadType: QuantumWorkloadType
  executionTarget: QuantumExecutionTarget
  backendClassId: string
  shots: number
  numQubits: number
  status: QuantumJobStatus
  outcome: string
  maxMillicreditsLimit: number
  quotedMillicredits: number
  spentMillicredits: number
  openquantumJobId: string | null
  qsSha256: string
  artifactPrefix: string
  metrics: Readonly<Record<string, unknown>>
  errorCode: string
  errorMessage: string
  requestedBy: string
  createdAt: string
  updatedAt: string
  availableArtifacts: readonly string[]
}

type QuantumJobListing = {
  jobs: readonly QuantumJob[]
}

type QuantumQuoteRequest = {
  workloadType: QuantumWorkloadType
  executionTarget: QuantumExecutionTarget
  backendClassId: string
  shots: number
  maxMillicreditsLimit: number
  anonymizedPayload?: Readonly<Record<string, unknown>>
}

type QuantumQuotePreview = {
  workloadType: QuantumWorkloadType
  executionTarget: QuantumExecutionTarget
  backendClassId: string
  shots: number
  circuitsCount: number
  quotedMillicredits: number
  planName: string
  priorityName: string
  windowRemainingMillicredits: number
  maxMillicreditsPerJob: number
  withinBudget: boolean
  reason: string
}

type QuantumJobDraft = {
  idempotencyKey: string
  workloadType: QuantumWorkloadType
  executionTarget: QuantumExecutionTarget
  backendClassId: string
  shots: number
  maxMillicreditsLimit: number
  confirmQuote: boolean
  anonymizedPayload: Readonly<Record<string, unknown>>
}

type QuantumReconcileResult = {
  reconciledCount: number
  stillUnknownCount: number
  resolvedJobIds: readonly string[]
}

type WarehouseShadowSnapshot = {
  source: string
  capturedAt: string
  totalPendingTasks: number
  capturedTasksCount: number
  sufficientForQaoa: boolean
  reason: string
  payload: Readonly<Record<string, unknown>> | null
}

type MatchingShadowSnapshot = {
  source: string
  capturedAt: string
  totalPendingOrders: number
  totalOnlineCouriers: number
  capturedOrdersCount: number
  capturedCouriersCount: number
  sufficientForQaoa: boolean
  reason: string
  payload: Readonly<Record<string, unknown>> | null
}

type QuantumSearch = {
  selected?: string
  creating?: boolean
}

type QuantumCatalogue = Catalogue & typeof en

export type {
  MatchingShadowSnapshot,
  QuantumBackendHealth,
  QuantumBackendHealthListing,
  QuantumBackendHealthStatus,
  QuantumBudget,
  QuantumCatalogue,
  QuantumExecutionTarget,
  QuantumJob,
  QuantumJobDraft,
  QuantumJobListing,
  QuantumJobStatus,
  QuantumQuotePreview,
  QuantumQuoteRequest,
  QuantumReconcileResult,
  QuantumSearch,
  QuantumWorkloadType,
  WarehouseShadowSnapshot
}
