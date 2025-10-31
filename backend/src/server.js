const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

// Initialize express app
const app = express();

// Connect to MongoDB Database
connectDB();

// Middlewares
app.use(cors()); // Enable Cross-Origin Resource Sharing
app.use(express.json()); // To parse JSON request bodies

// Welcome Route
app.get('/', (req, res) => {
  res.send('Vyapar Clone API is running...');
});

// API Routes
app.use('/api/auth', require('./routes/auth.route.js'));
app.use('/api/products', require('./routes/product.route.js'));
app.use('/api/invoices', require('./routes/invoice.route.js'));

// Define the port
const PORT = process.env.PORT || 5001;

// Start the server
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));