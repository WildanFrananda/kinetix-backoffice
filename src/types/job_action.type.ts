type JobAction =
  | { kind: "assign"; courierId: string; distanceKm: number }
  | { kind: "unassign"; courierId: string }
  | { kind: "cancel" }

export type { JobAction }
