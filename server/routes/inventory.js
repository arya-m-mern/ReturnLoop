import express from 'express';
import Product from '../models/Product.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

const sampleProducts = [
  {
    name: 'Wireless Headphones',
    sku: 'WH-1001',
    category: 'Electronics',
    stock: 45,
    price: 2499,
  },
  {
    name: 'Smart Watch',
    sku: 'SW-1002',
    category: 'Electronics',
    stock: 8,
    price: 3999,
  },
  {
    name: 'Running Shoes',
    sku: 'RS-1003',
    category: 'Fashion',
    stock: 32,
    price: 1899,
  },
  {
    name: 'Laptop Bag',
    sku: 'LB-1004',
    category: 'Accessories',
    stock: 0,
    price: 1299,
  },
  {
    name: 'Cotton T-Shirt',
    sku: 'TS-1005',
    category: 'Fashion',
    stock: 5,
    price: 799,
  },
  {
    name: 'Bluetooth Speaker',
    sku: 'BS-1006',
    category: 'Electronics',
    stock: 25,
    price: 1599,
  },
];

router.get('/', protect, authorizeRoles('admin', 'staff'), async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: 1 });

    res.json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

router.post('/', protect, authorizeRoles('admin'), async (req, res) => {
  try {
    const { name, sku, category, stock, price } = req.body;

    if (
      !name ||
      !sku ||
      !category ||
      stock === undefined ||
      price === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all product details',
      });
    }

    if (
      !Number.isInteger(Number(stock)) ||
      Number(stock) < 0 ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please enter valid stock and price values',
      });
    }

    const existingProduct = await Product.findOne({ sku: sku.trim() });

    if (existingProduct) {
      return res.status(409).json({
        success: false,
        message: 'A product with this SKU already exists',
      });
    }

    const product = await Product.create({
      name: name.trim(),
      sku: sku.trim(),
      category,
      stock: Number(stock),
      price: Number(price),
    });

    res.status(201).json({
      success: true,
      message: 'Product added successfully',
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error.code === 11000
          ? 'Product name or SKU already exists'
          : error.message,
    });
  }
});

router.post('/seed', protect, authorizeRoles('admin'), async (req, res) => {
  try {
    let products = await Product.find();

    if (products.length === 0) {
      products = await Product.insertMany(sampleProducts);
    }

    res.json({
      success: true,
      message: 'Inventory products loaded successfully',
      count: products.length,
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

router.patch(
  '/:id/stock',
  protect,
  authorizeRoles('admin', 'staff'),
  async (req, res) => {
    try {
      const { change } = req.body;

      if (change !== 1 && change !== -1) {
        return res.status(400).json({
          success: false,
          message: 'Stock change must be 1 or -1',
        });
      }

      const product = await Product.findById(req.params.id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found',
        });
      }

      if (change === -1 && product.stock === 0) {
        return res.status(400).json({
          success: false,
          message: 'Stock cannot go below zero',
        });
      }

      product.stock += change;
      await product.save();

      res.json({
        success: true,
        message: 'Stock updated successfully',
        product,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
);

export default router;
