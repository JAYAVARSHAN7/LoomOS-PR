export type ProductOffering = {
  id: string;
  name: string;
  shortDescription: string;
  description: string;
  materials: string[];
  leadTime: string;
  priceRange: string;
  categoryId: "stole-dupatta";
  colors: string[];
};

/** A contributor product using the existing stole / dupatta demand pipeline. */
export const CONTRIBUTOR_PRODUCT: ProductOffering = {
  id: "natural-dyed-cotton-stole",
  name: "Natural-dyed cotton stole",
  shortDescription: "A breathable handloom stole for everyday wear and gifting.",
  description:
    "Soft cotton woven in small batches and finished with plant-based colour. The compact format makes it a practical first product for a weaver testing a new buyer request.",
  materials: ["Handloom cotton", "Plant-based dye", "Small-batch finishing"],
  leadTime: "4–6 weaving days",
  priceRange: "₹900–₹1,400",
  categoryId: "stole-dupatta",
  colors: ["Indigo", "Madder red", "Turmeric yellow"],
};
