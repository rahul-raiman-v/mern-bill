// Logic for handling CRUD operations on invoices

const Invoice = require('../models/invoice.model.js');
const Product = require('../models/product.model.js');

// --- Get all invoices for the logged-in user ---
// @route   GET /api/invoices
exports.getInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// --- Get a single invoice by ID ---
// @route   GET /api/invoices/:id
exports.getInvoiceById = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }
    // Ensure the invoice belongs to the user
    if (invoice.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    res.json(invoice);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// --- Create a new invoice ---
// @route   POST /api/invoices
exports.createInvoice = async (req, res) => {
  const { customerName, items, taxRate, status } = req.body;
  
  if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Invoice must have at least one item' });
  }

  try {
    // --- Server-side calculation for security ---
    let subTotal = 0;
    const processedItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
          return res.status(404).json({ message: `Product with ID ${item.productId} not found.`});
      }
      const itemTotal = product.price * item.quantity;
      subTotal += itemTotal;
      processedItems.push({
          productId: item.productId,
          productName: product.name,
          quantity: item.quantity,
          price: product.price,
          total: itemTotal
      });

      // --- Adjust stock quantity ---
      product.stockQuantity -= item.quantity;
      await product.save();
    }
    
    const totalTax = subTotal * (taxRate / 100);
    const grandTotal = subTotal + totalTax;
    
    // Generate a simple invoice number (e.g., INV-timestamp)
    const invoiceNumber = `INV-${Date.now()}`;

    const invoice = new Invoice({
      user: req.user.id,
      invoiceNumber,
      customerName,
      items: processedItems,
      subTotal,
      taxRate,
      totalTax,
      grandTotal,
      status,
    });

    const createdInvoice = await invoice.save();
    res.status(201).json(createdInvoice);
  } catch (error) {
    res.status(400).json({ message: 'Invoice creation failed', error: error.message });
  }
};

// --- Update an invoice ---
// @route   PUT /api/invoices/:id
exports.updateInvoice = async (req, res) => {
    // For this app, we'll primarily allow updating the status (e.g., to 'Paid')
    const { status } = req.body;
    try {
        let invoice = await Invoice.findById(req.params.id);
        if (!invoice) {
            return res.status(404).json({ message: 'Invoice not found' });
        }
        if (invoice.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized' });
        }
        
        invoice.status = status || invoice.status;

        const updatedInvoice = await invoice.save();
        res.json(updatedInvoice);

    } catch (error) {
        res.status(400).json({ message: 'Invoice update failed', error: error.message });
    }
};

// --- Delete an invoice ---
// @route   DELETE /api/invoices/:id
exports.deleteInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }
    if (invoice.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    // --- IMPORTANT: Restore stock quantities ---
    for (const item of invoice.items) {
        const product = await Product.findById(item.productId);
        if(product) {
            product.stockQuantity += item.quantity;
            await product.save();
        }
    }

    await invoice.deleteOne();
    res.json({ message: 'Invoice removed and stock restored' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};
