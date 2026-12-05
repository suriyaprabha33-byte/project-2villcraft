const express = require('express');
const {
  listCategories,
  listProducts,
  getProductDetails,
  listPublicArtisans,
  getPublicArtisanProfile,
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  getWishlist,
  toggleWishlist,
  createReview,
} = require('../controllers/marketplaceController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Public Marketplace
router.get('/categories', listCategories);
router.get('/products', listProducts);
router.get('/products/:id', getProductDetails);
router.get('/artisans', listPublicArtisans);
router.get('/artisans/:id', getPublicArtisanProfile);

// Authenticated Customer Cart, Wishlist, Reviews
router.get('/cart', authenticate, getCart);
router.post('/cart', authenticate, addToCart);
router.put('/cart', authenticate, updateCartItem);
router.delete('/cart/:productId', authenticate, removeFromCart);

router.get('/wishlist', authenticate, getWishlist);
router.post('/wishlist/toggle', authenticate, toggleWishlist);

router.post('/reviews', authenticate, createReview);

module.exports = router;
