import type { BffCall } from "../../types/bff_call.type"
import type {
  MatchingShadowSnapshot,
  QuantumBackendHealthListing,
  QuantumBudget,
  QuantumJob,
  QuantumJobDraft,
  QuantumJobListing,
  QuantumQuotePreview,
  QuantumQuoteRequest,
  QuantumReconcileResult,
  WarehouseShadowSnapshot
} from "../../types/quantum.type"
import {
  matchingShadowSnapshotSchema,
  quantumBackendHealthListingSchema,
  quantumBudgetSchema,
  quantumJobListingSchema,
  quantumJobSchema,
  quantumQuotePreviewSchema,
  quantumReconcileResultSchema,
  warehouseShadowSnapshotSchema
} from "../schemas/quantum_schemas"

const quantumBudgetCall: BffCall<QuantumBudget> = {
  endpoint: "quantum.getBudget",
  method: "GET",
  path: "/bff/api/v1/quantum/budget",
  schema: quantumBudgetSchema
}

const quantumBackendsHealthCall: BffCall<QuantumBackendHealthListing> = {
  endpoint: "quantum.listBackendHealth",
  method: "GET",
  path: "/bff/api/v1/quantum/backends/health",
  schema: quantumBackendHealthListingSchema
}

const quantumJobsCall: BffCall<QuantumJobListing> = {
  endpoint: "quantum.listJobs",
  method: "GET",
  path: "/bff/api/v1/quantum/jobs",
  query: { limit: "50" },
  schema: quantumJobListingSchema
}

function previewQuantumQuoteCall(request: QuantumQuoteRequest): BffCall<QuantumQuotePreview> {
  return {
    endpoint: "quantum.previewQuote",
    method: "POST",
    path: "/bff/api/v1/quantum/jobs/quote",
    body: request,
    schema: quantumQuotePreviewSchema
  }
}

function submitQuantumJobCall(draft: QuantumJobDraft): BffCall<QuantumJob> {
  return {
    endpoint: "quantum.submitJob",
    method: "POST",
    path: "/bff/api/v1/quantum/jobs",
    body: draft,
    schema: quantumJobSchema
  }
}

function reconcileQuantumJobsCall(maxJobs = 20): BffCall<QuantumReconcileResult> {
  return {
    endpoint: "quantum.reconcileUnknownJobs",
    method: "POST",
    path: "/bff/api/v1/quantum/jobs/reconcile",
    body: { maxJobs },
    schema: quantumReconcileResultSchema
  }
}

function quantumArtifactUrl(jobId: string, filename: string): string {
  return `/bff/api/v1/quantum/jobs/${encodeURIComponent(jobId)}/artifacts/${encodeURIComponent(filename)}`
}

function warehouseShadowSnapshotCall(maxTasks = 6): BffCall<WarehouseShadowSnapshot> {
  return {
    endpoint: "quantum.getWarehouseShadow",
    method: "GET",
    path: "/bff/api/v1/quantum/shadow/warehouse",
    query: { maxTasks: String(maxTasks) },
    schema: warehouseShadowSnapshotSchema
  }
}

function matchingShadowSnapshotCall(maxOrders = 3, maxCouriers = 3): BffCall<MatchingShadowSnapshot> {
  return {
    endpoint: "quantum.getMatchingShadow",
    method: "GET",
    path: "/bff/api/v1/quantum/shadow/matching",
    query: { maxOrders: String(maxOrders), maxCouriers: String(maxCouriers) },
    schema: matchingShadowSnapshotSchema
  }
}

export {
  matchingShadowSnapshotCall,
  previewQuantumQuoteCall,
  quantumArtifactUrl,
  quantumBackendsHealthCall,
  quantumBudgetCall,
  quantumJobsCall,
  reconcileQuantumJobsCall,
  submitQuantumJobCall,
  warehouseShadowSnapshotCall
}
