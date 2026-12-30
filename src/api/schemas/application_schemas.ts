import * as v from "valibot"
import { countSchema } from "./count_schema"
import { instantSchema } from "./instant_schema"

const sellerStatusSchema = v.picklist(["pending", "verified", "rejected"])

const courierStatusSchema = v.picklist(["pending", "approved", "rejected"])

const sellerApplicationSchema = v.object({
  applicationId: v.number(),
  userId: v.number(),
  principalId: v.nullable(v.string()),
  email: v.string(),
  storeName: v.string(),
  businessRegistrationNumber: v.string(),
  taxId: v.string(),
  streetAddress: v.string(),
  city: v.string(),
  postalCode: v.string(),
  status: sellerStatusSchema,
  verifiedAt: v.nullable(instantSchema),
  rejectedAt: v.nullable(instantSchema)
})

const courierApplicationSchema = v.object({
  applicationId: v.number(),
  principalId: v.string(),
  userId: v.number(),
  email: v.string(),
  vehiclePlate: v.nullable(v.string()),
  capacityKg: countSchema,
  status: courierStatusSchema,
  filedAt: instantSchema,
  approvedAt: v.nullable(instantSchema),
  rejectedAt: v.nullable(instantSchema)
})

export { courierApplicationSchema, courierStatusSchema, sellerApplicationSchema, sellerStatusSchema }
