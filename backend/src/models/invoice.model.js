// Mongoose Schema for Invoices

const mongoose = require('mongoose');

// Schema for individual items within an invoice
const invoiceItemSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  productName: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  price: { type: Number, required: true }, // Price per unit at the time of sale
  total: { type: Number, required: true },
});

const invoiceSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User',
  },
  invoiceNumber: {
    type: String,
    required: true,
  },
  customerName: {
    type: String,
    required: [true, 'Customer name is required'],
  },
  items: [invoiceItemSchema],
  subTotal: {
    type: Number,
    required: true,
  },
  taxRate: { // e.g., 18 for 18% GST
    type: Number,
    default: 0,
  },
  totalTax: {
    type: Number,
    default: 0,
  },
  grandTotal: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ['Paid', 'Unpaid', 'Draft'],
    default: 'Unpaid',
  },
  invoiceDate: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

// Ensure invoice numbers are unique per user
invoiceSchema.index({ user: 1, invoiceNumber: 1 }, { unique: true });

const Invoice = mongoose.model('Invoice', invoiceSchema);
module.exports = Invoice;
