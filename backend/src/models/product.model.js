// Mongoose Schema for Products/Inventory

const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User', // Reference to the user who owns this product
  },
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
  },
  sku: {
    type: String,
    trim: true,
    // SKU should be unique per user
  },
  price: {
    type: Number,
    required: [true, 'Product price is required'],
    default: 0,
  },
  stockQuantity: {
    type: Number,
    required: [true, 'Stock quantity is required'],
    default: 0,
  },
  lowStockThreshold: {
    type: Number,
    default: 5,
  }
}, {
  timestamps: true,
});

// Create a compound index to ensure SKU is unique per user
productSchema.index({ user: 1, sku: 1 }, { unique: true, partialFilterExpression: { sku: { $type: "string" } } });


const Product = mongoose.model('Product', productSchema);
module.exports = Product;
