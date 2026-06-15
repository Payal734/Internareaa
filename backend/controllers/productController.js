const Product = require('../models/Product');

// @desc    Get all products (role-based pricing)
// @route   GET /api/products
const getProducts = async (req, res) => {
  try {
    const products = await Product.find({ status: 'active' })
      .populate('category', 'categoryName')
      .populate('company', 'companyName logo');

    const role = req.user ? req.user.role : 'Guest';

    const filtered = products.map((p) => {
      const obj = p.toObject();
      if (role === 'Admin') return obj;
      if (role === 'Distributor') {
        delete obj.retailerPrice;
        return obj;
      }
      if (role === 'Retailer') {
        delete obj.distributorPrice;
        return obj;
      }
      // Guest/User: hide all prices
      delete obj.mrp;
      delete obj.distributorPrice;
      delete obj.retailerPrice;
      return obj;
    });

    res.json({ success: true, message: 'Products fetched successfully', data: filtered });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
const getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category', 'categoryName')
      .populate('company', 'companyName logo');

    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    res.json({ success: true, message: 'Product fetched successfully', data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create product (Admin only)
// @route   POST /api/products
const createProduct = async (req, res) => {
  try {
    const { productName, description, category, company, mrp, distributorPrice, retailerPrice, stock } = req.body;

    if (!productName || !mrp || !distributorPrice || !retailerPrice) {
      return res.status(400).json({ success: false, message: 'productName, mrp, distributorPrice, retailerPrice are required' });
    }

    const imageUrl = req.file ? req.file.path : '';

    const product = await Product.create({
      productName,
      description,
      category,
      company,
      image: imageUrl,
      mrp,
      distributorPrice,
      retailerPrice,
      stock: stock || 0,
    });

    res.status(201).json({ success: true, message: 'Product created successfully', data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update product (Admin only)
// @route   PUT /api/products/:id
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    if (req.file) req.body.image = req.file.path;

    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ success: true, message: 'Product updated successfully', data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete product (Admin only)
// @route   DELETE /api/products/:id
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    await product.deleteOne();
    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getProducts, getProduct, createProduct, updateProduct, deleteProduct };
