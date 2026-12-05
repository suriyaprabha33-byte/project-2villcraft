import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { resolveMediaUrl } from '../services/api';
import { formatCurrency } from '../utils/formatters';

export default function CartPage() {
  const { cartItems, cartSubtotal, updateQuantity, removeFromCart } = useCart();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <h1 className="font-display text-3xl font-bold text-forest">Shopping Cart</h1>

      {cartItems.length === 0 ? (
        <div className="bg-white rounded-3xl border border-beige p-12 text-center space-y-3">
          <ShoppingBag className="w-12 h-12 text-stone-400 mx-auto" />
          <p className="text-stone-600 font-medium">Your VillCraft shopping cart is empty.</p>
          <Link
            to="/explore"
            className="inline-block px-5 py-2.5 rounded-xl bg-terracotta text-white text-sm font-semibold"
          >
            Explore Handicrafts
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white rounded-2xl border border-beige divide-y divide-stone-100">
            {cartItems.map((item) => (
              <div key={item.product._id} className="p-4 flex items-center gap-4">
                <img
                  src={resolveMediaUrl(item.product.images?.[0])}
                  alt={item.product.name}
                  className="w-20 h-20 rounded-xl object-cover bg-beige/40"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/products/${item.product._id}`}
                    className="font-display font-bold text-stone-900 hover:text-terracotta line-clamp-1"
                  >
                    {item.product.name}
                  </Link>
                  <div className="text-xs text-stone-500">{item.product.categoryName}</div>
                  <div className="text-sm font-bold text-forest mt-1">
                    {formatCurrency(item.product.price)}
                  </div>
                </div>
                <div className="flex items-center border border-stone-200 rounded-lg">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.product._id, item.quantity - 1)}
                    className="px-2.5 py-1 text-sm font-bold"
                  >
                    -
                  </button>
                  <span className="px-2.5 text-sm">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                    className="px-2.5 py-1 text-sm font-bold"
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => removeFromCart(item.product._id)}
                  className="p-2 text-stone-400 hover:text-red-600"
                  aria-label="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 bg-white rounded-2xl border border-beige p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-forest">Order Summary</h2>
            <div className="flex justify-between text-sm text-stone-600">
              <span>Subtotal</span>
              <span className="font-semibold text-stone-900">{formatCurrency(cartSubtotal)}</span>
            </div>
            <div className="flex justify-between text-sm text-stone-600">
              <span>Shipping</span>
              <span>{cartSubtotal >= 1500 ? 'Free' : formatCurrency(60)}</span>
            </div>
            <div className="pt-3 border-t border-stone-100 flex justify-between font-bold text-base text-forest">
              <span>Estimated Total</span>
              <span>{formatCurrency(cartSubtotal + (cartSubtotal >= 1500 ? 0 : 60))}</span>
            </div>
            <Link
              to="/checkout"
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-terracotta text-white font-semibold text-sm hover:bg-terracotta-600"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
