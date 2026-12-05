import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  BadgeCheck,
  Heart,
  MapPin,
  Package,
  Ruler,
  ShoppingCart,
  Star,
  Truck,
} from 'lucide-react';
import api, { resolveMediaUrl } from '../services/api';
import { formatCurrency, formatDate } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart, toggleWishlist, wishlist } = useCart();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [qty, setQty] = useState(1);
  const [message, setMessage] = useState('');
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });

  const load = async () => {
    const { data } = await api.get(`/marketplace/products/${id}`);
    setProduct(data.product);
    setReviews(data.reviews || []);
  };

  useEffect(() => {
    load();
  }, [id]);

  if (!product) {
    return <div className="max-w-6xl mx-auto p-10 text-center text-stone-500">Loading craft details...</div>;
  }

  const isWishlisted = wishlist.some((p) => (p._id || p) === product._id);

  const handleAddToCart = async () => {
    if (!user) return setMessage('Please login to add items to your cart.');
    await addToCart(product._id, qty);
    setMessage('Added to shopping cart.');
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) return setMessage('Please login to post a review.');
    try {
      await api.post('/marketplace/reviews', { productId: product._id, ...reviewForm });
      setReviewForm({ rating: 5, title: '', comment: '' });
      setMessage('Thank you! Your review has been published.');
      load();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Unable to submit review');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {message && (
        <div className="p-3 rounded-xl bg-forest text-white text-sm font-medium">{message}</div>
      )}

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Product Image */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-beige p-4">
          <img
            src={resolveMediaUrl(product.images?.[0])}
            alt={product.name}
            className="w-full h-96 object-cover rounded-2xl bg-beige/40"
          />
        </div>

        {/* Details */}
        <div className="lg:col-span-6 space-y-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-terracotta">
              {product.categoryName}
            </span>
            <h1 className="font-display text-3xl font-bold text-stone-900 mt-1">{product.name}</h1>
            <div className="mt-2 flex items-center gap-4 text-sm text-stone-600">
              <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
                <Star className="w-4 h-4 fill-current" /> {product.ratingAverage || 'New'} ({product.ratingCount} reviews)
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-4 h-4 text-forest" />
                {product.location?.village}, {product.location?.district}
              </span>
            </div>
          </div>

          <div className="text-3xl font-bold text-forest">{formatCurrency(product.price)}</div>

          <p className="text-stone-700 leading-relaxed text-sm">{product.description}</p>

          <div className="grid sm:grid-cols-2 gap-3 text-xs bg-white p-4 rounded-2xl border border-beige">
            <div className="flex items-start gap-2">
              <Package className="w-4 h-4 text-terracotta shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-stone-900">Handmade Production</div>
                <div className="text-stone-600">{product.handmadeDetails || '100% handcrafted in rural workshop'}</div>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Ruler className="w-4 h-4 text-terracotta shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-stone-900">Dimensions</div>
                <div className="text-stone-600">{product.dimensions || 'Standard craft size'}</div>
              </div>
            </div>
            <div className="flex items-start gap-2 sm:col-span-2">
              <Truck className="w-4 h-4 text-forest shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-stone-900">Shipping Information</div>
                <div className="text-stone-600">{product.shippingInfo}</div>
              </div>
            </div>
          </div>

          {/* Quantity & Actions */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center border border-stone-300 rounded-xl bg-white">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="px-3 py-2 font-bold text-stone-700"
              >
                -
              </button>
              <span className="px-4 text-sm font-semibold">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(product.stock || 1, q + 1))}
                className="px-3 py-2 font-bold text-stone-700"
              >
                +
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-terracotta text-white font-semibold hover:bg-terracotta-600 disabled:opacity-50"
            >
              <ShoppingCart className="w-4 h-4" />
              {product.stock > 0 ? `Add to Cart (${product.stock} left)` : 'Out of Stock'}
            </button>

            <button
              type="button"
              onClick={() => user && toggleWishlist(product._id)}
              className={`p-3 rounded-xl border ${
                isWishlisted ? 'border-terracotta bg-terracotta-50 text-terracotta' : 'border-stone-300 bg-white text-stone-600'
              }`}
              title="Wishlist"
            >
              <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Artisan Card */}
          {product.artisan && (
            <Link
              to={`/artisans/${product.artisan._id}`}
              className="block p-4 rounded-2xl bg-forest-50 border border-forest-100 hover:border-forest transition"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-forest font-semibold uppercase">Crafted By Artisan</div>
                  <div className="font-display font-bold text-stone-900 flex items-center gap-1.5 mt-0.5">
                    {product.artisan.fullName}
                    {product.artisan.verificationStatus === 'approved' && (
                      <BadgeCheck className="w-4 h-4 text-emerald-600" />
                    )}
                  </div>
                  <div className="text-xs text-stone-600">
                    {product.artisan.address?.village}, {product.artisan.address?.mandal},{' '}
                    {product.artisan.address?.district}
                  </div>
                </div>
                <span className="text-xs font-semibold text-terracotta">View Profile &rarr;</span>
              </div>
            </Link>
          )}
        </div>
      </div>

      {/* Reviews */}
      <div className="grid lg:grid-cols-12 gap-8 pt-6 border-t border-beige">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-2xl font-bold text-forest">Customer Reviews</h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-stone-500 bg-white p-6 rounded-2xl border border-beige">
              No reviews yet. Be the first to review this craft!
            </p>
          ) : (
            reviews.map((rev) => (
              <div key={rev._id} className="bg-white p-4 rounded-2xl border border-beige space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="font-semibold text-stone-900 text-sm">{rev.customer?.fullName || 'Customer'}</div>
                  <span className="text-xs text-stone-400">{formatDate(rev.createdAt)}</span>
                </div>
                <div className="flex items-center gap-1 text-amber-500 text-xs">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                  ))}
                  {rev.isVerifiedPurchase && (
                    <span className="ml-2 text-emerald-700 font-semibold">Verified Purchase</span>
                  )}
                </div>
                {rev.title && <div className="font-semibold text-sm text-stone-800">{rev.title}</div>}
                <p className="text-sm text-stone-600">{rev.comment}</p>
              </div>
            ))
          )}
        </div>

        <div className="lg:col-span-5">
          <form onSubmit={handleSubmitReview} className="bg-white p-6 rounded-2xl border border-beige space-y-4">
            <h3 className="font-display font-bold text-lg text-forest">Write a Review</h3>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Rating</label>
              <select
                value={reviewForm.rating}
                onChange={(e) => setReviewForm((f) => ({ ...f, rating: Number(e.target.value) }))}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>{n} Stars</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Headline</label>
              <input
                type="text"
                value={reviewForm.title}
                onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Summary of your experience"
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Review</label>
              <textarea
                required
                rows={3}
                value={reviewForm.comment}
                onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                placeholder="Share craftsmanship quality, packaging, etc."
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-forest text-white font-semibold text-sm hover:bg-forest-700"
            >
              Submit Review
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
