import type { BffCall } from "../../types/bff_call.type"
import type { FleetCourier } from "../../types/fleet_courier.type"
import { courierAnswerSchema } from "../schemas/dispatch_schemas"

function courierCall(id: string): BffCall<FleetCourier> {
  return {
    endpoint: "matching.getDriver",
    method: "GET",
    path: `/bff/api/v1/matching/drivers/${encodeURIComponent(id)}`,
    schema: courierAnswerSchema
  }
}

export { courierCall }
