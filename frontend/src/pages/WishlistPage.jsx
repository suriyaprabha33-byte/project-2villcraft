import React from 'react';
import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';

export default function WishlistPage() {
  const { wishlist } = useCart();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <h1 className="font-display text-3xl font-bold text-forest">My Saved Wishlist</h1>

      {wishlist.length === 0 ? (
        <div className="bg-white rounded-3xl border border-beige p-12 text-center space-y-3">
          <Heart className="w-12 h-12 text-stone-400 mx-auto" />
          <p className="text-stone-600">You have not saved any handicrafts yet.</p>
          <Link
            to="/explore"
            className="inline-block px-5 py-2.5 rounded-xl bg-terracotta text-white text-sm font-semibold"
          >
            Discover Crafts
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {wishlist.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
