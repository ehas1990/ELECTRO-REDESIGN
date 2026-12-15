import { Product } from "@/types/store";

/**
 * Dynamic product-slug -> 3D model (.glb / .gltf) registry.
 * Add any product's verified GLB/GLTF path here (e.g. "/models/my-product.glb")
 * or set `model3dUrl` directly on the product in src/data/catalog.ts.
 */
export const PRODUCT_3D_MODELS: Record<string, string> = {};

/**
 * Resolves the 3D model URL for a given product.
 * Returns undefined if no verified GLB/GLTF model is attached.
 */
export function resolveProduct3DModel(product: Product): string | undefined {
  const direct = product.model3dUrl?.trim();
  if (direct && /\.(glb|gltf)(\?.*)?$/i.test(direct)) {
    return direct;
  }
  const mapped = PRODUCT_3D_MODELS[product.slug]?.trim();
  if (mapped && /\.(glb|gltf)(\?.*)?$/i.test(mapped)) {
    return mapped;
  }
  return undefined;
}
