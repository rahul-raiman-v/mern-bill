// API routes for invoicing

const express = require('express');
const router = express.Router();
const {
  getInvoices,
  getInvoiceById,
  createInvoice,
  updateInvoice,
  deleteInvoice,
} = require('../controllers/invoice.controller.js');
const { protect } = require('../middleware/auth.middleware.js');

// Protect all invoice routes
router.use(protect);

// @route   GET /api/invoices
// @desc    Get all invoices for the logged-in user
router.get('/', getInvoices);

// @route   POST /api/invoices
// @desc    Create a new invoice
router.post('/', createInvoice);

// @route   GET /api/invoices/:id
// @desc    Get a single invoice by its ID
router.get('/:id', getInvoiceById);

// @route   PUT /api/invoices/:id
// @desc    Update an invoice (e.g., to change status)
router.put('/:id', updateInvoice);

// @route   DELETE /api/invoices/:id
// @desc    Delete an invoice
router.delete('/:id', deleteInvoice);

module.exports = router;
