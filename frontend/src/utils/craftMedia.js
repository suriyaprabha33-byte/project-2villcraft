import { resolveMediaUrl } from '../services/api';

export const DEMO_PRODUCT_IMAGE_BY_SLUG = {
  'etikoppaka-lacquer-wooden-doll-set-demo': '/products/etikoppaka-dolls.jpg',
  'traditional-wooden-spice-box-demo': '/products/wooden-spice-box.jpg',
  'araku-woven-bamboo-pendant-lampshade-demo': '/products/bamboo-lampshade.jpg',
  'tribal-dokra-brass-peacock-diya-demo': '/products/dokra-peacock-diya.jpg',
  'godavari-terracotta-cooling-clay-jug-demo':
    'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=85',
  'hand-carved-clay-earthen-pot-demo':
    'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1200&q=85',
  'uppada-jamdani-forest-green-saree-demo': '/handloom-textiles.webp',
  'natural-indigo-palm-leaf-organizer-demo': '/palm-leaf-craft.jpg',
  'heritage-terracotta-brass-necklace-demo': '/products/terracotta-brass-necklace.jpg',
  'hand-chiseled-soapstone-lotus-demo': '/products/soapstone-lotus-holder.jpg',
};

export const CATEGORY_IMAGE_MAP = {
  'Bamboo and cane crafts': '/products/bamboo-lampshade.jpg',
  Terracotta:
    'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=85',
  'Pottery and clay products':
    'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1200&q=85',
  'Wooden handicrafts': '/products/etikoppaka-dolls.jpg',
  'Handloom and textiles': '/handloom-textiles.webp',
  'Tribal handicrafts': '/products/dokra-peacock-diya.jpg',
  'Palm leaf crafts': '/palm-leaf-craft.jpg',
  'Metal crafts': '/products/dokra-peacock-diya.jpg',
  'Stone crafts': '/products/soapstone-lotus-holder.jpg',
  'Leather crafts':
    'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1200&q=85',
  'Natural fiber crafts':
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=85',
  'Traditional jewellery': '/products/terracotta-brass-necklace.jpg',
  'Handmade decorative products': '/products/wooden-spice-box.jpg',
};

export const DEFAULT_CRAFT_IMAGE = '/products/bamboo-lampshade.jpg';

export const DEFAULT_ARTISAN_AVATAR =
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=85';

export const DEFAULT_WORKSHOP_IMAGE =
  'https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=1200&q=85';

const normalizedCategoryImages = Object.fromEntries(
  Object.entries(CATEGORY_IMAGE_MAP).map(([name, image]) => [name.trim().toLowerCase(), image])
);

function getUsableMediaUrl(raw) {
  if (typeof raw !== 'string' || !raw.trim() || raw.startsWith('/uploads/demo/')) return null;
  return resolveMediaUrl(raw.trim());
}

export function getCategoryImage(categoryName) {
  if (typeof categoryName !== 'string') return DEFAULT_CRAFT_IMAGE;
  return normalizedCategoryImages[categoryName.trim().toLowerCase()] || DEFAULT_CRAFT_IMAGE;
}

export function getProductImage(product) {
  if (product?.slug && DEMO_PRODUCT_IMAGE_BY_SLUG[product.slug]) {
    return DEMO_PRODUCT_IMAGE_BY_SLUG[product.slug];
  }
  const raw = product?.images?.[0];
  return getUsableMediaUrl(raw) || getCategoryImage(product?.categoryName);
}

export function getArtisanAvatar(artisan) {
  return getUsableMediaUrl(artisan?.profilePhotoUrl) || DEFAULT_ARTISAN_AVATAR;
}

export function getWorkshopImage(url) {
  return getUsableMediaUrl(url) || DEFAULT_WORKSHOP_IMAGE;
}
