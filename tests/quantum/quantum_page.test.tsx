import { createMemoryHistory, createRootRoute, createRoute, createRouter, RouterProvider } from "@tanstack/react-router"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"
import { QuantumPage } from "../../src/features/quantum/QuantumPage"
import { quantumSearch } from "../../src/features/quantum/quantum_search"
import { inPlace } from "../../src/ui/in_place"
import { AppProviders, testQueryClient } from "../support/app_providers"
import { axeViolations } from "../support/axe"
import { fakeBff } from "../support/fake_bff"

vi.mock("../../src/api/governor", async () => {
  const { createRequestGovernor } = await import("../../src/api/request_governor")

  return {
    requestsPerMinute: 80,
    governor: createRequestGovernor({
      limit: Number.MAX_SAFE_INTEGER,
      windowMs: 60_000,
      now: Date.now,
      channelName: null
    })
  }
})

let bff = fakeBff({})

afterEach(() => {
  expect(bff.unexpected).toEqual([])
  vi.unstubAllGlobals()
})

const budgetFixture = {
  windowId: "2026-Q4",
  windowStart: "2026-10-01T00:00:00+00:00",
  windowEnd: "2026-12-30T00:00:00+00:00",
  millicreditsAllocated: 25000,
  millicreditsReserved: 0,
  millicreditsSpent: 17000,
  millicreditsRemaining: 8000,
  maxMillicreditsPerJob: 5000
}

const healthFixture = {
  backends: [
    {
      backendClassId: "iqm:garnet",
      status: "HEALTHY",
      latestChshS: 2.5234,
      latestBellFidelity: 0.9102,
      lastProbedAt: "2026-12-15T10:00:00+00:00",
      lastJobId: "probe-job-1"
    }
  ]
}

const completedJob = {
  jobId: "qjob-1",
  idempotencyKey: "wave-local-1",
  workloadType: "WAREHOUSE_WAVE_QAOA",
  executionTarget: "LOCAL_SIM",
  backendClassId: "local:qdk",
  shots: 256,
  numQubits: 6,
  status: "COMPLETED",
  outcome: "COMPLETED",
  maxMillicreditsLimit: 0,
  quotedMillicredits: 0,
  spentMillicredits: 0,
  openquantumJobId: null,
  qsSha256: "abc123def456",
  artifactPrefix: "jobs/qjob-1",
  metrics: { approximation_ratio: 0.7488, best_shot_ratio: 1.0 },
  errorCode: "",
  errorMessage: "",
  requestedBy: "staff-alice",
  createdAt: "2026-12-15T12:00:00+00:00",
  updatedAt: "2026-12-15T12:00:01+00:00",
  availableArtifacts: ["circuit.qasm", "circuit.ll", "result.json"]
}

function show(path: string) {
  const root = createRootRoute()

  const page = createRoute({
    getParentRoute: () => root,
    path: "/quantum",
    validateSearch: quantumSearch,
    component: function QuantumRoute() {
      const navigate = page.useNavigate()

      return <QuantumPage search={page.useSearch()} onSearch={(next) => void navigate({ search: next, ...inPlace })} />
    }
  })

  const router = createRouter({
    routeTree: root.addChildren([page]),
    history: createMemoryHistory({ initialEntries: [path] })
  })

  const view = render(
    <AppProviders client={testQueryClient()}>
      <RouterProvider router={router} />
    </AppProviders>
  )

  return { router, ...view }
}

describe("quantum lab", () => {
  it("shows the 90-day Spark credit ledger, QPU CHSH health table, and job list with zero axe violations", async () => {
    bff = fakeBff({
      "GET /bff/api/v1/quantum/budget": () => Response.json(budgetFixture),
      "GET /bff/api/v1/quantum/backends/health": () => Response.json(healthFixture),
      "GET /bff/api/v1/quantum/jobs": () => Response.json({ jobs: [completedJob] })
    })

    const { container } = show("/quantum")

    expect(await screen.findByText("8.000 Spark")).toBeInTheDocument()
    expect(screen.getByText("iqm:garnet")).toBeInTheDocument()
    expect(screen.getByText("2.5234")).toBeInTheDocument()
    expect(screen.getByText("0.9102")).toBeInTheDocument()
    expect(screen.getByRole("option", { name: /Warehouse wave batching/ })).toBeInTheDocument()
    expect(await axeViolations(container)).toEqual([])
  })

  it("displays benchmark metrics and downloadable circuit artifacts for a selected job", async () => {
    bff = fakeBff({
      "GET /bff/api/v1/quantum/budget": () => Response.json(budgetFixture),
      "GET /bff/api/v1/quantum/backends/health": () => Response.json(healthFixture),
      "GET /bff/api/v1/quantum/jobs": () => Response.json({ jobs: [completedJob] })
    })

    show("/quantum?selected=qjob-1")

    const article = await screen.findByRole("article", { name: /Warehouse wave batching/ })
    expect(within(article).getByText("0.7488")).toBeInTheDocument()
    const qasmLink = within(article).getByRole("link", { name: "Download circuit.qasm" })
    expect(qasmLink).toHaveAttribute("href", "/bff/api/v1/quantum/jobs/qjob-1/artifacts/circuit.qasm")
  })

  it("submits a LOCAL_SIM job directly with zero credit confirmation modal", async () => {
    let jobs: unknown[] = []
    bff = fakeBff({
      "GET /bff/api/v1/quantum/budget": () => Response.json(budgetFixture),
      "GET /bff/api/v1/quantum/backends/health": () => Response.json(healthFixture),
      "GET /bff/api/v1/quantum/jobs": () => Response.json({ jobs }),
      "POST /bff/api/v1/quantum/jobs": () => {
        jobs = [completedJob]
        return Response.json(completedJob, { status: 201 })
      }
    })

    const user = userEvent.setup()
    show("/quantum?creating=true")

    await user.click(await screen.findByRole("button", { name: "Run local simulation" }))

    expect(await screen.findByText(/Submitted.*LOCAL_SIM.*COMPLETED/)).toBeInTheDocument()
    const submitted = bff.seen.find((req) => req.route === "POST /bff/api/v1/quantum/jobs")?.body as Record<
      string,
      unknown
    >

    expect(submitted.executionTarget).toBe("LOCAL_SIM")
    expect(submitted.confirmQuote).toBe(false)
    expect(submitted.maxMillicreditsLimit).toBe(0)
  })

  it("requires a live quote preview and explicit modal confirmation before submitting a REAL_QPU job", async () => {
    const qpuJob = {
      ...completedJob,
      jobId: "qjob-real-1",
      executionTarget: "REAL_QPU",
      backendClassId: "iqm:garnet",
      quotedMillicredits: 1000,
      spentMillicredits: 1000,
      openquantumJobId: "oq-123"
    }

    let jobs: unknown[] = []
    bff = fakeBff({
      "GET /bff/api/v1/quantum/budget": () => Response.json(budgetFixture),
      "GET /bff/api/v1/quantum/backends/health": () => Response.json(healthFixture),
      "GET /bff/api/v1/quantum/jobs": () => Response.json({ jobs }),
      "POST /bff/api/v1/quantum/jobs/quote": () =>
        Response.json({
          workloadType: "CALIBRATION_PROBE",
          executionTarget: "REAL_QPU",
          backendClassId: "iqm:garnet",
          shots: 256,
          circuitsCount: 6,
          quotedMillicredits: 1000,
          planName: "Public Compute",
          priorityName: "Standard",
          windowRemainingMillicredits: 8000,
          maxMillicreditsPerJob: 5000,
          withinBudget: true,
          reason: "Quote is within active 90-day budget window and per-job cap"
        }),
      "POST /bff/api/v1/quantum/jobs": () => {
        jobs = [qpuJob]
        return Response.json(qpuJob, { status: 201 })
      }
    })

    const user = userEvent.setup()
    show("/quantum?creating=true")

    await user.selectOptions(await screen.findByLabelText("Execution target"), "REAL_QPU")
    await user.click(screen.getByRole("button", { name: "Preview live QPU quote…" }))

    const dialog = await screen.findByRole("alertdialog", { name: "Confirm real QPU execution" })
    expect(within(dialog).getByText("1.000 Spark")).toBeInTheDocument()
    expect(within(dialog).getByRole("button", { name: "Cancel" })).toHaveFocus()
    expect(bff.seen.some((req) => req.route === "POST /bff/api/v1/quantum/jobs")).toBe(false)

    await user.click(within(dialog).getByRole("button", { name: "Confirm & submit to QPU" }))

    expect(await screen.findByText(/Submitted.*REAL_QPU.*COMPLETED/)).toBeInTheDocument()
    const submitted = bff.seen.find((req) => req.route === "POST /bff/api/v1/quantum/jobs")?.body as Record<
      string,
      unknown
    >

    expect(submitted.executionTarget).toBe("REAL_QPU")
    expect(submitted.confirmQuote).toBe(true)
    expect(submitted.backendClassId).toBe("iqm:garnet")
  })

  it("loads an anonymized live warehouse shadow snapshot and submits it as anonymizedPayload", async () => {
    const shadowPayload = {
      tasks: [
        { task_index: 0, zone_id: 0, urgency_bias: 0.75 },
        { task_index: 1, zone_id: 1, urgency_bias: 0.25 }
      ],
      same_zone_affinity: 1.5,
      balance_penalty: 0.35,
      depth_p: 1,
      workload_key: "warehouse-wave-2q-shadow",
      reuse_frozen_angles: true
    }

    let jobs: unknown[] = []
    bff = fakeBff({
      "GET /bff/api/v1/quantum/budget": () => Response.json(budgetFixture),
      "GET /bff/api/v1/quantum/backends/health": () => Response.json(healthFixture),
      "GET /bff/api/v1/quantum/jobs": () => Response.json({ jobs }),
      "GET /bff/api/v1/quantum/shadow/warehouse": () =>
        Response.json({
          source: "live_warehouse_grpc",
          capturedAt: "2026-12-21T10:00:00+00:00",
          totalPendingTasks: 5,
          capturedTasksCount: 2,
          sufficientForQaoa: true,
          reason: "",
          payload: shadowPayload
        }),
      "POST /bff/api/v1/quantum/jobs": () => {
        jobs = [completedJob]
        return Response.json(completedJob, { status: 201 })
      }
    })

    const user = userEvent.setup()
    const { container } = show("/quantum?creating=true")

    await user.selectOptions(await screen.findByLabelText("Workload"), "WAREHOUSE_WAVE_QAOA")
    await user.click(screen.getByRole("button", { name: "Load live shadow snapshot" }))

    expect(await screen.findByText(/Loaded 2 pending task\(s\) \(of 5 live\)/)).toBeInTheDocument()
    expect(screen.getByText(/warehouse-wave-2q-shadow/)).toBeInTheDocument()
    expect(await axeViolations(container)).toEqual([])

    await user.click(screen.getByRole("button", { name: "Run local simulation" }))

    expect(await screen.findByText(/Submitted.*LOCAL_SIM.*COMPLETED/)).toBeInTheDocument()
    const submitted = bff.seen.find((req) => req.route === "POST /bff/api/v1/quantum/jobs")?.body as Record<
      string,
      unknown
    >

    expect(submitted.anonymizedPayload).toEqual(shadowPayload)
  })

  it("shows an honest insufficient-data notice when matching shadow snapshot lacks live couriers", async () => {
    bff = fakeBff({
      "GET /bff/api/v1/quantum/budget": () => Response.json(budgetFixture),
      "GET /bff/api/v1/quantum/backends/health": () => Response.json(healthFixture),
      "GET /bff/api/v1/quantum/jobs": () => Response.json({ jobs: [] }),
      "GET /bff/api/v1/quantum/shadow/matching": () =>
        Response.json({
          source: "live_matching_grpc",
          capturedAt: "2026-12-21T10:00:00+00:00",
          totalPendingOrders: 1,
          totalOnlineCouriers: 0,
          capturedOrdersCount: 1,
          capturedCouriersCount: 0,
          sufficientForQaoa: false,
          reason: "Matching currently has 1 active order(s) and 0 online courier(s); at least 2 of each are required",
          payload: null
        })
    })

    const user = userEvent.setup()
    show("/quantum?creating=true")

    await user.selectOptions(await screen.findByLabelText("Workload"), "MATCHING_DISPATCH_QAOA")
    await user.click(screen.getByRole("button", { name: "Load live shadow snapshot" }))

    expect(await screen.findByText(/at least 2 of each are required/)).toBeInTheDocument()
  })
})
