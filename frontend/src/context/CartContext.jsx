import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [wishlist, setWishlist] = useState([]);

  const refreshCartAndWishlist = async () => {
    if (!user) {
      setCartItems([]);
      setWishlist([]);
      return;
    }
    try {
      const [cartRes, wishRes] = await Promise.all([
        api.get('/marketplace/cart'),
        api.get('/marketplace/wishlist'),
      ]);
      setCartItems(cartRes.data.items || []);
      setWishlist(wishRes.data.products || []);
    } catch {
      // Ignore if non-customer session
    }
  };

  useEffect(() => {
    refreshCartAndWishlist();
  }, [user]);

  const addToCart = async (productId, quantity = 1) => {
    const { data } = await api.post('/marketplace/cart', { productId, quantity });
    setCartItems(data.items || []);
  };

  const updateQuantity = async (productId, quantity) => {
    const { data } = await api.put('/marketplace/cart', { productId, quantity });
    setCartItems(data.items || []);
  };

  const removeFromCart = async (productId) => {
    const { data } = await api.delete(`/marketplace/cart/${productId}`);
    setCartItems(data.items || []);
  };

  const toggleWishlist = async (productId) => {
    const { data } = await api.post('/marketplace/wishlist/toggle', { productId });
    setWishlist(data.products || []);
    return data.added;
  };

  const cartCount = cartItems.reduce((sum, i) => sum + (i.quantity || 0), 0);
  const cartSubtotal = cartItems.reduce(
    (sum, i) => sum + (i.product?.price || 0) * (i.quantity || 0),
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        wishlist,
        cartCount,
        cartSubtotal,
        addToCart,
        updateQuantity,
        removeFromCart,
        toggleWishlist,
        refreshCartAndWishlist,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
