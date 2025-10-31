// Logic for handling CRUD operations on products

const Product = require('../models/product.model.js');

// --- Get all products for the logged-in user ---
// @route   GET /api/products
exports.getProducts = async (req, res) => {
  try {
    const products = await Product.find({ user: req.user.id });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// --- Get a single product by ID ---
// @route   GET /api/products/:id
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    // Ensure the product belongs to the user
    if (product.user.toString() !== req.user.id) {
        return res.status(401).json({ message: 'Not authorized' });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// --- Create a new product ---
// @route   POST /api/products
exports.createProduct = async (req, res) => {
  const { name, sku, price, stockQuantity, lowStockThreshold } = req.body;

  try {
    const product = new Product({
      user: req.user.id,
      name,
      sku,
      price,
      stockQuantity,
      lowStockThreshold,
    });

    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error) {
     if (error.code === 11000) { // Handle duplicate SKU error
        return res.status(400).json({ message: 'SKU must be unique.' });
    }
    res.status(400).json({ message: 'Invalid product data', error: error.message });
  }
};

// --- Update an existing product ---
// @route   PUT /api/products/:id
exports.updateProduct = async (req, res) => {
  const { name, sku, price, stockQuantity, lowStockThreshold } = req.body;
  try {
    let product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
     // Check if user owns the product
    if (product.user.toString() !== req.user.id) {
        return res.status(401).json({ message: 'User not authorized' });
    }

    product.name = name || product.name;
    product.sku = sku || product.sku;
    product.price = price || product.price;
    product.stockQuantity = stockQuantity !== undefined ? stockQuantity : product.stockQuantity;
    product.lowStockThreshold = lowStockThreshold || product.lowStockThreshold;

    const updatedProduct = await product.save();
    res.json(updatedProduct);
  } catch (error) {
    res.status(400).json({ message: 'Product update failed', error: error.message });
  }
};

// --- Delete a product ---
// @route   DELETE /api/products/:id
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    // Check if user owns the product
    if (product.user.toString() !== req.user.id) {
        return res.status(401).json({ message: 'User not authorized' });
    }

    await product.deleteOne();
    res.json({ message: 'Product removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};
