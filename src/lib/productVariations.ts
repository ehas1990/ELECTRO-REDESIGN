import { Product, ProductColorVariation } from "@/types/store";

export interface EditionOption {
  id: string;
  label: string;
  labelAr: string;
  delta: number;
}

export const EDITION_OPTIONS: EditionOption[] = [
  {
    id: "standard",
    label: "Standard Edition",
    labelAr: "الإصدار القياسي",
    delta: 0,
  },
  {
    id: "pro-care",
    label: "2 Year ElectroCare",
    labelAr: "ضمان ElectroCare سنتين",
    delta: 12,
  },
];

export function getWholesaleDiscountRate(quantity: number): number {
  if (quantity >= 20) return 0.1;
  if (quantity >= 5) return 0.05;
  return 0;
}

export function computeUnitPrice(
  basePrice: number,
  variationDelta: number,
  editionDelta: number,
  quantity: number
): number {
  const configuredBase = basePrice + variationDelta + editionDelta;
  const discountRate = getWholesaleDiscountRate(quantity);
  return Number((configuredBase * (1 - discountRate)).toFixed(3));
}

export function getProductColorVariations(
  product: Product
): ProductColorVariation[] {
  if (product.colorVariations && product.colorVariations.length > 0) {
    return product.colorVariations;
  }

  const gallery = product.gallery.length > 0 ? product.gallery : [product.image];
  const baseSku = product.id.toUpperCase();
  const baseStock = product.stockCount;

  return [
    {
      id: "charcoal",
      name: "Titanium Charcoal",
      hex: "#171717",
      sku: `${baseSku}-CHR`,
      priceDelta: 0,
      stockCount: baseStock,
      inStock: product.inStock,
      image: gallery[0] ?? product.image,
    },
    {
      id: "orange",
      name: "Electric Orange",
      hex: "#F75A13",
      sku: `${baseSku}-ORG`,
      priceDelta: 0,
      stockCount: Math.max(1, Math.floor(baseStock * 0.6)),
      inStock: product.inStock,
      image: gallery[1] ?? gallery[0] ?? product.image,
    },
    {
      id: "silver",
      name: "Warm Silver",
      hex: "#E5E7EB",
      sku: `${baseSku}-SLV`,
      priceDelta: 0,
      stockCount: Math.max(1, Math.floor(baseStock * 0.45)),
      inStock: product.inStock,
      image: gallery[2] ?? gallery[0] ?? product.image,
    },
  ];
}
