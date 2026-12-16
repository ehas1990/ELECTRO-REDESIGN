import { CategorySlug, Product } from "@/types/store";
import type { ProductVideoItem, ProductWithMedia } from "@/components/product/ProductMediaGallery";

const CATEGORY_DEMO_VIDEOS: Record<CategorySlug, string> = {
  "printers-office": "/videos/tech-demo.mp4",
  "smart-devices-security": "/videos/tech-demo.mp4",
  "laptops-computers": "/videos/laptops.mp4",
  "mobiles-tablets": "/videos/smartphones.mp4",
  "headphones-speakers": "/videos/headphones.mp4",
  "tv-audio": "/videos/headphones.mp4",
  "general-electronics": "/videos/cameras.mp4",
  "watch-smart-fitness-bands": "/videos/tech-demo.mp4",
  games: "/videos/gaming.mp4",
  "home-appliances": "/videos/tech-demo.mp4",
  "kitchen-appliances": "/videos/tech-demo.mp4",
  "mobile-tablet-accessories": "/videos/smartphones.mp4",
  "car-accessories": "/videos/tech-demo.mp4",
};

/**
 * Resolves product-specific videos if attached, or falls back to a
 * category-matched local MP4 demo video so every product page has working video.
 */
export function resolveProductVideos(
  product: Product | ProductWithMedia
): ProductVideoItem[] {
  const withMedia = product as ProductWithMedia;
  const list: ProductVideoItem[] = [];

  if (withMedia.videos && withMedia.videos.length > 0) {
    for (const v of withMedia.videos) {
      if (v.url?.trim()) list.push(v);
    }
  }

  if (
    withMedia.videoUrl?.trim() &&
    !list.some((v) => v.url === withMedia.videoUrl)
  ) {
    list.push({
      url: withMedia.videoUrl.trim(),
      poster: product.image,
      title: "Product Video",
    });
  }

  if (list.length === 0) {
    const demoUrl =
      CATEGORY_DEMO_VIDEOS[product.category] ?? "/videos/tech-demo.mp4";
    list.push({
      url: demoUrl,
      poster: product.image,
      title: "Product Demo",
    });
  }

  return list;
}
