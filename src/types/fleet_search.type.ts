import type { CourierStatus } from "./courier_status.type"

type FleetSearch = {
  status?: CourierStatus | undefined
  courier?: string | undefined
}

export type { FleetSearch }
