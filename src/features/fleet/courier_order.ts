import type { CourierStatus } from "../../types/courier_status.type"
import type { FleetCourier } from "../../types/fleet_courier.type"

const rank: Readonly<Record<CourierStatus, number>> = { online: 0, busy: 1, offline: 2 }

function sortedCouriers(couriers: readonly FleetCourier[]): FleetCourier[] {
  return [...couriers].sort((a, b) => rank[a.status] - rank[b.status] || a.id.localeCompare(b.id))
}

function matchingCouriers(
  couriers: readonly FleetCourier[],
  status: CourierStatus | undefined,
  query: string
): FleetCourier[] {
  const wanted = query.trim().toLowerCase()

  return couriers.filter(
    (courier) =>
      (status === undefined || courier.status === status) &&
      (courier.id.toLowerCase().includes(wanted) || courier.vehiclePlate.toLowerCase().includes(wanted))
  )
}

export { matchingCouriers, sortedCouriers }
