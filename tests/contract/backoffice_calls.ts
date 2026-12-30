import { applicantProfileCall } from "../../src/api/calls/applicant_profile_call"
import { approveCourierCall } from "../../src/api/calls/approve_courier_call"
import { approvePredicateCall } from "../../src/api/calls/approve_predicate_call"
import { assignDispatchCall } from "../../src/api/calls/assign_dispatch_call"
import { attentionSagasCall } from "../../src/api/calls/attention_sagas_call"
import { binStockCall } from "../../src/api/calls/bin_stock_call"
import { cancelDispatchCall } from "../../src/api/calls/cancel_dispatch_call"
import { caseDetailCall } from "../../src/api/calls/case_detail_call"
import { casesCall } from "../../src/api/calls/cases_call"
import { categoriesCall } from "../../src/api/calls/categories_call"
import { completeOrderCall } from "../../src/api/calls/complete_order_call"
import { courierApplicationsCall } from "../../src/api/calls/courier_applications_call"
import { courierApplicationsTallyCall } from "../../src/api/calls/courier_applications_tally_call"
import { courierCall } from "../../src/api/calls/courier_call"
import { courierJobsCall } from "../../src/api/calls/courier_jobs_call"
import { createCategoryCall } from "../../src/api/calls/create_category_call"
import { deleteCategoryCall } from "../../src/api/calls/delete_category_call"
import { dispatchJobCall } from "../../src/api/calls/dispatch_job_call"
import { dispatchJobsCall } from "../../src/api/calls/dispatch_jobs_call"
import { dispatchSummaryCall } from "../../src/api/calls/dispatch_summary_call"
import { enableTwoFactorCall } from "../../src/api/calls/enable_two_factor_call"
import { fleetCouriersCall } from "../../src/api/calls/fleet_couriers_call"
import { loginCall } from "../../src/api/calls/login_call"
import { logoutCall } from "../../src/api/calls/logout_call"
import { meCall } from "../../src/api/calls/me_call"
import { nearbyCouriersCall } from "../../src/api/calls/nearby_couriers_call"
import { orderCall } from "../../src/api/calls/order_call"
import { pendingCourierApplicationsCall } from "../../src/api/calls/pending_courier_applications_call"
import { pendingSellerApplicationsCall } from "../../src/api/calls/pending_seller_applications_call"
import { predicatesCall } from "../../src/api/calls/predicates_call"
import { productCall } from "../../src/api/calls/product_call"
import { rejectCourierCall } from "../../src/api/calls/reject_courier_call"
import { rejectReturnCall } from "../../src/api/calls/reject_return_call"
import { rejectSellerCall } from "../../src/api/calls/reject_seller_call"
import { returnsNeedingAttentionCall } from "../../src/api/calls/returns_needing_attention_call"
import { sagasNeedingAttentionCall } from "../../src/api/calls/sagas_needing_attention_call"
import { searchOrdersCall } from "../../src/api/calls/search_orders_call"
import { sellerApplicationsCall } from "../../src/api/calls/seller_applications_call"
import { sellerApplicationsTallyCall } from "../../src/api/calls/seller_applications_tally_call"
import { sessionCall } from "../../src/api/calls/session_call"
import { setupTwoFactorCall } from "../../src/api/calls/setup_two_factor_call"
import { stockAdjustmentsCall } from "../../src/api/calls/stock_adjustments_call"
import { stockMovementCall } from "../../src/api/calls/stock_movement_call"
import { stockReceiptsCall } from "../../src/api/calls/stock_receipts_call"
import { unassignDispatchCall } from "../../src/api/calls/unassign_dispatch_call"
import { updateCategoryCall } from "../../src/api/calls/update_category_call"
import { upsertBinCall } from "../../src/api/calls/upsert_bin_call"
import { verifySellerCall } from "../../src/api/calls/verify_seller_call"
import { verifyTwoFactorCall } from "../../src/api/calls/verify_two_factor_call"
import { warehouseBinsCall } from "../../src/api/calls/warehouse_bins_call"
import { withdrawPredicateCall } from "../../src/api/calls/withdraw_predicate_call"
import type { BffCall } from "../../src/types/bff_call.type"

const backofficeCalls: ReadonlyArray<BffCall<unknown>> = [
  sessionCall,
  predicatesCall,
  approvePredicateCall({
    label: "Experienced courier",
    minimums: { deliveries: 100, ratingHundredths: 450, daysActive: 90 },
    freshnessDays: 30
  }),
  withdrawPredicateCall("4b5c6d7e-8f90-4a1b-9c2d-3e4f5a6b7c8d"),
  casesCall("confirmed"),
  caseDetailCall("9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d", "confirmed"),
  loginCall("admin@example.com", "correct horse"),
  verifyTwoFactorCall("123456"),
  setupTwoFactorCall,
  enableTwoFactorCall("123456"),
  logoutCall,
  meCall,
  dispatchSummaryCall,
  fleetCouriersCall,
  courierCall("11111111-1111-4111-8111-111111111117"),
  dispatchJobsCall({ status: "pending", before: 4812 }),
  dispatchJobCall(4812),
  nearbyCouriersCall({ near: { latitude: -6.1754, longitude: 106.8272 }, radiusKm: 3 }),
  assignDispatchCall(4813, "11111111-1111-4111-8111-111111111117"),
  unassignDispatchCall(4813),
  cancelDispatchCall(3920),
  courierJobsCall("11111111-1111-4111-8111-111111111117"),
  pendingSellerApplicationsCall,
  pendingCourierApplicationsCall,
  returnsNeedingAttentionCall,
  sagasNeedingAttentionCall,
  attentionSagasCall,
  orderCall("0b6d3c2e-8f1a-4c5d-9e2b-1a2b3c4d5e6f"),
  searchOrdersCall({
    statuses: ["PAID", "DELIVERED"],
    createdFrom: "2026-11-01T00:00:00+07:00",
    createdTo: "2026-11-10T00:00:00+07:00",
    merchant: "3aa957c8-b802-4d58-b9fc-f7b76ce60fa3",
    customer: "9f1d2c3b-4a5e-4f60-8a7b-1c2d3e4f5a6b",
    orderNumber: "ORD-20261105-0001",
    before: "AQjfOI6fOUk0P4ocXm0rTp-KB1s8nR4vZNu9wRs"
  }),
  completeOrderCall("ORD-20261022-7F3A9C1B"),
  rejectReturnCall("RMA-20261019-4B8D2E6A", "Foto dari pembeli menunjukkan segel kemasan masih utuh"),
  sellerApplicationsCall({ status: "pending", after: 40 }),
  verifySellerCall(57),
  rejectSellerCall(57),
  sellerApplicationsTallyCall(new Date(2026, 9, 29)),
  courierApplicationsCall({ status: "rejected", after: 0 }),
  approveCourierCall("3c9e2a41-7b5d-4f08-9a1c-2d6e8f0b4c17"),
  rejectCourierCall("3c9e2a41-7b5d-4f08-9a1c-2d6e8f0b4c17"),
  courierApplicationsTallyCall(new Date(2026, 9, 26)),
  applicantProfileCall(42),
  categoriesCall,
  createCategoryCall({ name: "Pakaian", slug: "pakaian" }),
  updateCategoryCall(3, { name: "Pakaian Pria", slug: "pakaian-pria" }),
  deleteCategoryCall(4),
  warehouseBinsCall("A-01-4"),
  binStockCall({ sku: "GAMIS-RED-M", binCode: "A-01-3" }, 204),
  stockReceiptsCall({ binCode: "A-01-3" }, 912),
  stockAdjustmentsCall({ sku: "GAMIS-RED-M" }, undefined),
  upsertBinCall({ code: "A-01-3", zone: "A", shelfLevel: 3 }),
  productCall("KAOS-HITAM-M"),
  stockMovementCall({
    kind: "receipt",
    binCode: "A-01-3",
    sku: "GAMIS-RED-M",
    merchantPrincipalId: "3f6c1a2e-8b4d-4e7f-9a1c-5d2e7b8f0a14",
    quantity: 24,
    note: "Inbound delivery, carton 2 of 3",
    idempotencyKey: "0b8f2c1e-6d4a-4f7b-9c2d-5a1e8f0b7c3d"
  }),
  stockMovementCall({
    kind: "adjustment",
    binCode: "A-01-3",
    sku: "GAMIS-RED-M",
    merchantPrincipalId: "3f6c1a2e-8b4d-4e7f-9a1c-5d2e7b8f0a14",
    delta: -2,
    reason: "DAMAGE",
    note: "Two units torn at the seam",
    idempotencyKey: "4d2a9e7c-1b3f-4a6e-8c5d-7f0e2b9a1c64"
  })
]

const otherAppOnly: Readonly<Record<string, string>> = {
  "rest.edge.login.case.session": "a password alone starts a session on the seller web only",
  "rest.edge.verifyTwoFactor.case.sessionSellerWeb": "the seller web's session; the backoffice admits only admins"
}

const sellerExamples: Readonly<Record<string, string>> = {
  "rest.edge.session.case.signedIn": "the documented example is a seller's session; on the backoffice it is an admin's"
}

export { backofficeCalls, otherAppOnly, sellerExamples }
