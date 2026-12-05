const express = require('express');
const { body } = require('express-validator');
const {
  registerCustomer,
  registerArtisan,
  login,
  getMe,
  updateProfile,
} = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validate');

const router = express.Router();

router.post(
  '/register',
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  handleValidationErrors,
  registerCustomer
);

router.post(
  '/register-artisan',
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required'),
    body('phone').trim().notEmpty().withMessage('Phone number is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('village').trim().notEmpty().withMessage('Village is required'),
    body('mandal').trim().notEmpty().withMessage('Mandal is required'),
    body('district').trim().notEmpty().withMessage('District is required'),
    body('pinCode').trim().notEmpty().withMessage('PIN code is required'),
    body('categoryName').trim().notEmpty().withMessage('Craft category is required'),
    body('specialization').trim().notEmpty().withMessage('Specialization is required'),
    body('yearsOfExperience').isNumeric().withMessage('Experience must be numeric'),
    body('description').trim().notEmpty().withMessage('Artisan description is required'),
    body('productionCapacity').trim().notEmpty().withMessage('Production capacity is required'),
  ],
  handleValidationErrors,
  registerArtisan
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  handleValidationErrors,
  login
);

router.get('/me', authenticate, getMe);
router.put('/profile', authenticate, updateProfile);

module.exports = router;
