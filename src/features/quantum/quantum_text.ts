import en from "../../catalogue/quantum/en.json"
import id from "../../catalogue/quantum/id.json"
import { featureCatalogues } from "../../i18n/feature_catalogues"
import { useLocale } from "../../i18n/use_locale"
import type { QuantumCatalogue } from "../../types/quantum.type"

const quantumCatalogues = featureCatalogues(en, id satisfies typeof en)

function useQuantumText(): QuantumCatalogue {
  return quantumCatalogues[useLocale()]
}

export { useQuantumText }
