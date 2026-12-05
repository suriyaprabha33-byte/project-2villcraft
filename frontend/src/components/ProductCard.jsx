import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import { resolveMediaUrl } from '../services/api';
import { formatCurrency } from '../utils/formatters';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function ProductCard({ product, onNotify }) {
  const { user } = useAuth();
  const { addToCart, toggleWishlist, wishlist } = useCart();
  const isWishlisted = wishlist.some((p) => (p._id || p) === product._id);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!user) {
      onNotify?.('Please login to add crafts to your cart.');
      return;
    }
    await addToCart(product._id, 1);
    onNotify?.(`Added "${product.name}" to cart.`);
  };

  const handleWish = async (e) => {
    e.preventDefault();
    if (!user) {
      onNotify?.('Please login to save items to your wishlist.');
      return;
    }
    const added = await toggleWishlist(product._id);
    onNotify?.(added ? 'Saved to wishlist' : 'Removed from wishlist');
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="bg-white rounded-2xl border border-beige shadow-sm hover:shadow-md overflow-hidden flex flex-col"
    >
      <Link to={`/products/${product._id}`} className="relative block aspect-[4/3] bg-beige/40 overflow-hidden">
        <img
          src={resolveMediaUrl(product.images?.[0])}
          alt={product.name}
          className="w-full h-full object-cover"
        />
        {product.isDemo && (
          <span className="absolute top-2.5 left-2.5 bg-white/90 text-stone-700 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-stone-200">
            Demo Craft
          </span>
        )}
        <button
          type="button"
          onClick={handleWish}
          className={`absolute top-2.5 right-2.5 p-2 rounded-full bg-white/90 shadow-sm transition ${
            isWishlisted ? 'text-terracotta' : 'text-stone-500 hover:text-terracotta'
          }`}
          aria-label="Toggle Wishlist"
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>
      </Link>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-terracotta">
            {product.categoryName}
          </div>
          <Link
            to={`/products/${product._id}`}
            className="mt-1 block font-display font-bold text-stone-900 hover:text-terracotta line-clamp-2"
          >
            {product.name}
          </Link>
          <div className="mt-1.5 flex items-center gap-1 text-xs text-stone-500">
            <MapPin className="w-3.5 h-3.5 text-forest shrink-0" />
            <span className="truncate">
              {product.location?.village}, {product.location?.district}
            </span>
          </div>
        </div>

        <div className="pt-2 border-t border-stone-100 flex items-center justify-between">
          <div>
            <div className="text-lg font-bold text-forest">{formatCurrency(product.price)}</div>
            <div className="flex items-center gap-1 text-xs text-amber-600">
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>{product.ratingAverage || 'New'}</span>
              {product.ratingCount > 0 && (
                <span className="text-stone-400">({product.ratingCount})</span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={product.stock <= 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-terracotta text-white text-xs font-semibold hover:bg-terracotta-600 disabled:opacity-50 transition"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            {product.stock > 0 ? 'Add' : 'Sold Out'}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
