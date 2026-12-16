import type { BffCall } from "../../types/bff_call.type"
import type {
  QuantumBackendHealthListing,
  QuantumBudget,
  QuantumJob,
  QuantumJobDraft,
  QuantumJobListing,
  QuantumQuotePreview,
  QuantumQuoteRequest,
  QuantumReconcileResult
} from "../../types/quantum.type"
import {
  quantumBackendHealthListingSchema,
  quantumBudgetSchema,
  quantumJobListingSchema,
  quantumJobSchema,
  quantumQuotePreviewSchema,
  quantumReconcileResultSchema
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

export {
  previewQuantumQuoteCall,
  quantumArtifactUrl,
  quantumBackendsHealthCall,
  quantumBudgetCall,
  quantumJobsCall,
  reconcileQuantumJobsCall,
  submitQuantumJobCall
}
