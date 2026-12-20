import { queryOptions } from "@tanstack/react-query"
import { bffFetch } from "../../api/bff_fetch"
import { quantumBackendsHealthCall, quantumBudgetCall, quantumJobsCall } from "../../api/calls/quantum_calls"

const quantumBudgetKey = ["bff", "quantum-budget"] as const
const quantumHealthKey = ["bff", "quantum-health"] as const
const quantumJobsKey = ["bff", "quantum-jobs"] as const

function quantumBudgetQuery() {
  return queryOptions({
    queryKey: quantumBudgetKey,
    queryFn: ({ signal }) => bffFetch(quantumBudgetCall, signal)
  })
}

function quantumHealthQuery() {
  return queryOptions({
    queryKey: quantumHealthKey,
    queryFn: ({ signal }) => bffFetch(quantumBackendsHealthCall, signal)
  })
}

function quantumJobsQuery() {
  return queryOptions({
    queryKey: quantumJobsKey,
    queryFn: ({ signal }) => bffFetch(quantumJobsCall, signal)
  })
}

export { quantumBudgetKey, quantumBudgetQuery, quantumHealthKey, quantumHealthQuery, quantumJobsKey, quantumJobsQuery }
