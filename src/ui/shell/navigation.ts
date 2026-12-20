import type { NavItem } from "../../types/nav_item.type"
import { ArrowUUpLeft } from "../icons/ArrowUUpLeft"
import { Atom } from "../icons/Atom"
import { IdentificationCard } from "../icons/IdentificationCard"
import { LinkBreak } from "../icons/LinkBreak"
import { MapTrifold } from "../icons/MapTrifold"
import { Moped } from "../icons/Moped"
import { Path } from "../icons/Path"
import { Receipt } from "../icons/Receipt"
import { SealCheck } from "../icons/SealCheck"
import { ShieldCheck } from "../icons/ShieldCheck"
import { SquaresFour } from "../icons/SquaresFour"
import { Storefront } from "../icons/Storefront"
import { Tag } from "../icons/Tag"
import { Warehouse } from "../icons/Warehouse"

const navigation: readonly NavItem[] = [
  { to: "/", label: "nav.overview", icon: SquaresFour, exact: true },
  { to: "/dispatch", label: "nav.dispatch", icon: Path, exact: false },
  { to: "/fleet", label: "nav.fleet", icon: MapTrifold, exact: false },
  { to: "/orders", label: "nav.orders", icon: Receipt, exact: true },
  { to: "/orders/sagas", label: "nav.sagas", icon: LinkBreak, exact: false },
  { to: "/orders/returns", label: "nav.returns", icon: ArrowUUpLeft, exact: false },
  { to: "/approvals/sellers", label: "nav.sellers", icon: Storefront, exact: false },
  { to: "/approvals/couriers", label: "nav.couriers", icon: Moped, exact: false },
  { to: "/catalog/categories", label: "nav.categories", icon: Tag, exact: false },
  { to: "/warehouse/stock", label: "nav.stock", icon: Warehouse, exact: false },
  { to: "/seal/predicates", label: "nav.predicates", icon: SealCheck, exact: false },
  { to: "/seal/cases", label: "nav.cases", icon: ShieldCheck, exact: false },
  { to: "/quantum", label: "nav.quantum", icon: Atom, exact: false },
  { to: "/account", label: "nav.account", icon: IdentificationCard, exact: false }
]

export { navigation }
