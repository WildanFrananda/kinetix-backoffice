import { createFileRoute } from "@tanstack/react-router"
import { QuantumPage } from "../../features/quantum/QuantumPage"
import { quantumSearch } from "../../features/quantum/quantum_search"
import type { QuantumSearch } from "../../types/quantum.type"
import { inPlace } from "../../ui/in_place"

function QuantumRoute() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()

  function onSearch(next: QuantumSearch): void {
    void navigate({ search: next, ...inPlace })
  }

  return <QuantumPage search={search} onSearch={onSearch} />
}

const Route = createFileRoute("/_signed_in/quantum")({
  validateSearch: quantumSearch,
  component: QuantumRoute
})

export { Route }
