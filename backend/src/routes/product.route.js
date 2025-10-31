// API routes for inventory management

const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/product.controller.js');
const { protect } = require('../middleware/auth.middleware.js');

// Apply the 'protect' middleware to all routes in this file
router.use(protect);

// @route   GET /api/products
// @desc    Get all products for the logged-in user
router.get('/', getProducts);

// @route   POST /api/products
// @desc    Create a new product
router.post('/', createProduct);

// @route   GET /api/products/:id
// @desc    Get a single product by its ID
router.get('/:id', getProductById);

// @route   PUT /api/products/:id
// @desc    Update a product's details
router.put('/:id', updateProduct);

// @route   DELETE /api/products/:id
// @desc    Delete a product
router.delete('/:id', deleteProduct);

module.exports = router;
