import type { Icon } from "@phosphor-icons/react"
import type { Catalogue } from "./catalogue.type"

type NavItem = {
  to:
    | "/"
    | "/dispatch"
    | "/fleet"
    | "/orders"
    | "/orders/sagas"
    | "/orders/returns"
    | "/approvals/sellers"
    | "/approvals/couriers"
    | "/catalog/categories"
    | "/warehouse/stock"
    | "/seal/predicates"
    | "/seal/cases"
    | "/quantum"
    | "/account"
  label: keyof Catalogue
  icon: Icon
  exact: boolean
}

export type { NavItem }
