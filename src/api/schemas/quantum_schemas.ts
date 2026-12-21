import * as v from "valibot"
import type {
  MatchingShadowSnapshot,
  QuantumBackendHealth,
  QuantumBackendHealthListing,
  QuantumBudget,
  QuantumJob,
  QuantumJobListing,
  QuantumQuotePreview,
  QuantumReconcileResult,
  WarehouseShadowSnapshot
} from "../../types/quantum.type"

const workloadSchema = v.picklist([
  "CALIBRATION_PROBE",
  "FAIR_TIE_BREAKER",
  "GROVER_PROMO_SEARCH",
  "WAREHOUSE_WAVE_QAOA",
  "MATCHING_DISPATCH_QAOA"
])

const targetSchema = v.picklist(["LOCAL_SIM", "REAL_QPU"])

const jobStatusSchema = v.picklist([
  "PENDING",
  "OPTIMIZING_LOCAL",
  "QUOTED",
  "SUBMITTED",
  "RUNNING_ON_QPU",
  "COMPLETED",
  "FAILED",
  "BUDGET_EXCEEDED",
  "SUBMIT_UNKNOWN"
])

const healthStatusSchema = v.picklist(["HEALTHY", "DEGRADED", "UNAVAILABLE"])

const quantumBudgetSchema: v.GenericSchema<unknown, QuantumBudget> = v.object({
  windowId: v.string(),
  windowStart: v.string(),
  windowEnd: v.string(),
  millicreditsAllocated: v.number(),
  millicreditsReserved: v.number(),
  millicreditsSpent: v.number(),
  millicreditsRemaining: v.number(),
  maxMillicreditsPerJob: v.number()
})

const quantumBackendHealthSchema: v.GenericSchema<unknown, QuantumBackendHealth> = v.object({
  backendClassId: v.string(),
  status: healthStatusSchema,
  latestChshS: v.nullable(v.number()),
  latestBellFidelity: v.nullable(v.number()),
  lastProbedAt: v.string(),
  lastJobId: v.string()
})

const quantumBackendHealthListingSchema: v.GenericSchema<unknown, QuantumBackendHealthListing> = v.object({
  backends: v.array(quantumBackendHealthSchema)
})

const quantumJobSchema: v.GenericSchema<unknown, QuantumJob> = v.object({
  jobId: v.string(),
  idempotencyKey: v.string(),
  workloadType: workloadSchema,
  executionTarget: targetSchema,
  backendClassId: v.string(),
  shots: v.number(),
  numQubits: v.number(),
  status: jobStatusSchema,
  outcome: v.string(),
  maxMillicreditsLimit: v.number(),
  quotedMillicredits: v.number(),
  spentMillicredits: v.number(),
  openquantumJobId: v.nullable(v.string()),
  qsSha256: v.string(),
  artifactPrefix: v.string(),
  metrics: v.record(v.string(), v.unknown()),
  errorCode: v.string(),
  errorMessage: v.string(),
  requestedBy: v.string(),
  createdAt: v.string(),
  updatedAt: v.string(),
  availableArtifacts: v.array(v.string())
})

const quantumJobListingSchema: v.GenericSchema<unknown, QuantumJobListing> = v.object({
  jobs: v.array(quantumJobSchema)
})

const quantumQuotePreviewSchema: v.GenericSchema<unknown, QuantumQuotePreview> = v.object({
  workloadType: workloadSchema,
  executionTarget: targetSchema,
  backendClassId: v.string(),
  shots: v.number(),
  circuitsCount: v.number(),
  quotedMillicredits: v.number(),
  planName: v.string(),
  priorityName: v.string(),
  windowRemainingMillicredits: v.number(),
  maxMillicreditsPerJob: v.number(),
  withinBudget: v.boolean(),
  reason: v.string()
})

const quantumReconcileResultSchema: v.GenericSchema<unknown, QuantumReconcileResult> = v.object({
  reconciledCount: v.number(),
  stillUnknownCount: v.number(),
  resolvedJobIds: v.array(v.string())
})

const warehouseShadowSnapshotSchema: v.GenericSchema<unknown, WarehouseShadowSnapshot> = v.object({
  source: v.string(),
  capturedAt: v.string(),
  totalPendingTasks: v.number(),
  capturedTasksCount: v.number(),
  sufficientForQaoa: v.boolean(),
  reason: v.string(),
  payload: v.nullable(v.record(v.string(), v.unknown()))
})

const matchingShadowSnapshotSchema: v.GenericSchema<unknown, MatchingShadowSnapshot> = v.object({
  source: v.string(),
  capturedAt: v.string(),
  totalPendingOrders: v.number(),
  totalOnlineCouriers: v.number(),
  capturedOrdersCount: v.number(),
  capturedCouriersCount: v.number(),
  sufficientForQaoa: v.boolean(),
  reason: v.string(),
  payload: v.nullable(v.record(v.string(), v.unknown()))
})

export {
  matchingShadowSnapshotSchema,
  quantumBackendHealthListingSchema,
  quantumBudgetSchema,
  quantumJobListingSchema,
  quantumJobSchema,
  quantumQuotePreviewSchema,
  quantumReconcileResultSchema,
  warehouseShadowSnapshotSchema
}
