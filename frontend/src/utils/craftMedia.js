import { resolveMediaUrl } from '../services/api';

export const CATEGORY_IMAGE_MAP = {
  'Bamboo and cane crafts':
    'https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=1200&q=85',
  Terracotta:
    'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=85',
  'Pottery and clay products':
    'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1200&q=85',
  'Wooden handicrafts':
    'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1200&q=85',
  'Handloom and textiles':
    '/handloom-textiles.webp',
  'Tribal handicrafts':
    'https://images.unsplash.com/photo-1582582621959-48d27397dc69?auto=format&fit=crop&w=1200&q=85',
  'Palm leaf crafts':
    '/palm-leaf-craft.jpg',
  'Metal crafts':
    'https://images.unsplash.com/photo-1582582621959-48d27397dc69?auto=format&fit=crop&w=1200&q=85',
  'Stone crafts':
    'https://images.unsplash.com/photo-1544967082-d9d25d867d66?auto=format&fit=crop&w=1200&q=85',
  'Leather crafts':
    'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1200&q=85',
  'Natural fiber crafts':
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=85',
  'Traditional jewellery':
    'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1200&q=85',
  'Handmade decorative products':
    'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=85',
};

export const DEFAULT_CRAFT_IMAGE =
  'https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=1200&q=85';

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
  const raw = product?.images?.[0];
  return getUsableMediaUrl(raw) || getCategoryImage(product?.categoryName);
}

export function getArtisanAvatar(artisan) {
  return getUsableMediaUrl(artisan?.profilePhotoUrl) || DEFAULT_ARTISAN_AVATAR;
}

export function getWorkshopImage(url) {
  return getUsableMediaUrl(url) || DEFAULT_WORKSHOP_IMAGE;
}
