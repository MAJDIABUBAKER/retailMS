'use strict';

const { Product, Category, Inventory } = require('../models');
const { Op } = require('sequelize');

// ── GET /products ─────────────────────────────────────────────────────────────
exports.index = async (req, res) => {
  try {
    const { search, categoryId, status } = req.query;
    const where = {};

    if (search)     where.name = { [Op.like]: `%${search}%` };
    if (categoryId) where.categoryId = categoryId;
    if (status !== undefined && status !== '') where.isActive = status === '1';

    const [products, categories] = await Promise.all([
      Product.findAll({
        where,
        include: [{ model: Category, as: 'category', attributes: ['id', 'name'] }],
        order  : [['name', 'ASC']],
      }),
      Category.findAll({ where: { isActive: true }, order: [['name', 'ASC']] }),
    ]);

    res.render('products/index', {
      title: 'Products', products, categories,
      filters: { search: search || '', categoryId: categoryId || '', status: status || '' },
    });
  } catch (err) {
    console.error('[ProductController] index:', err);
    req.flash('error', 'Failed to load products.');
    res.redirect('/dashboard');
  }
};

// ── GET /products/create ──────────────────────────────────────────────────────
exports.create = async (req, res) => {
  try {
    const categories = await Category.findAll({ where: { isActive: true }, order: [['name', 'ASC']] });
    res.render('products/create', { title: 'New Product', categories });
  } catch (err) {
    req.flash('error', 'Failed to load form.');
    res.redirect('/products');
  }
};

// ── POST /products ────────────────────────────────────────────────────────────
exports.store = async (req, res) => {
  const { sku, barcode, name, description, categoryId, costPrice, sellingPrice, unit, reorderLevel, taxRate } = req.body;
  try {
    await Product.create({
      sku: sku.trim().toUpperCase(),
      barcode: barcode ? barcode.trim() : null,
      name: name.trim(),
      description,
      categoryId,
      costPrice     : parseFloat(costPrice),
      sellingPrice  : parseFloat(sellingPrice),
      unit          : unit || 'piece',
      reorderLevel  : parseInt(reorderLevel) || 10,
      taxRate       : parseFloat(taxRate) || 0,
    });
    req.flash('success', `Product "${name}" created successfully.`);
    res.redirect('/products');
  } catch (err) {
    console.error('[ProductController] store:', err);
    if (err.name === 'SequelizeUniqueConstraintError') {
      req.flash('error', 'SKU or barcode already exists.');
    } else {
      req.flash('error', 'Failed to create product: ' + err.message);
    }
    res.redirect('/products/create');
  }
};

// ── GET /products/:id ─────────────────────────────────────────────────────────
exports.show = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [
        { model: Category,  as: 'category' },
        { model: Inventory, as: 'inventoryRecords' },
      ],
    });
    if (!product) { req.flash('error', 'Product not found.'); return res.redirect('/products'); }
    res.render('products/show', { title: product.name, product });
  } catch (err) {
    req.flash('error', 'Failed to load product.');
    res.redirect('/products');
  }
};

// ── GET /products/:id/edit ────────────────────────────────────────────────────
exports.edit = async (req, res) => {
  try {
    const [product, categories] = await Promise.all([
      Product.findByPk(req.params.id),
      Category.findAll({ where: { isActive: true }, order: [['name', 'ASC']] }),
    ]);
    if (!product) { req.flash('error', 'Product not found.'); return res.redirect('/products'); }
    res.render('products/edit', { title: 'Edit Product', product, categories });
  } catch (err) {
    req.flash('error', 'Failed to load product.');
    res.redirect('/products');
  }
};

// ── PUT /products/:id ─────────────────────────────────────────────────────────
exports.update = async (req, res) => {
  const { sku, barcode, name, description, categoryId, costPrice, sellingPrice, unit, reorderLevel, taxRate, isActive } = req.body;
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) { req.flash('error', 'Product not found.'); return res.redirect('/products'); }
    await product.update({
      sku          : sku.trim().toUpperCase(),
      barcode      : barcode ? barcode.trim() : null,
      name         : name.trim(),
      description,
      categoryId,
      costPrice    : parseFloat(costPrice),
      sellingPrice : parseFloat(sellingPrice),
      unit         : unit || 'piece',
      reorderLevel : parseInt(reorderLevel) || 10,
      taxRate      : parseFloat(taxRate) || 0,
      isActive     : isActive === '1',
    });
    req.flash('success', `Product "${name}" updated.`);
    res.redirect('/products');
  } catch (err) {
    console.error('[ProductController] update:', err);
    req.flash('error', 'Failed to update product.');
    res.redirect(`/products/${req.params.id}/edit`);
  }
};

// ── DELETE /products/:id ──────────────────────────────────────────────────────
exports.destroy = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) { req.flash('error', 'Product not found.'); return res.redirect('/products'); }
    await product.update({ isActive: false }); // soft delete
    req.flash('success', `Product "${product.name}" deactivated.`);
    res.redirect('/products');
  } catch (err) {
    req.flash('error', 'Failed to deactivate product.');
    res.redirect('/products');
  }
};
