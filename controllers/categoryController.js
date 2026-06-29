'use strict';

const { Category, Product } = require('../models');

// ── GET /categories ───────────────────────────────────────────────────────────
exports.index = async (req, res) => {
  try {
    const categories = await Category.findAll({
      order: [['sortOrder', 'ASC'], ['name', 'ASC']],
    });
    res.render('categories/index', { title: 'Categories', categories });
  } catch (err) {
    req.flash('error', 'Failed to load categories.');
    res.redirect('/dashboard');
  }
};

// ── GET /categories/create ────────────────────────────────────────────────────
exports.create = (req, res) => {
  res.render('categories/create', { title: 'New Category' });
};

// ── POST /categories ──────────────────────────────────────────────────────────
exports.store = async (req, res) => {
  const { name, description, sortOrder } = req.body;
  try {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    await Category.create({ name: name.trim(), slug, description, sortOrder: parseInt(sortOrder) || 0 });
    req.flash('success', `Category "${name}" created.`);
    res.redirect('/categories');
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      req.flash('error', 'A category with that name already exists.');
    } else {
      req.flash('error', 'Failed to create category: ' + err.message);
    }
    res.redirect('/categories/create');
  }
};

// ── GET /categories/:id/edit ──────────────────────────────────────────────────
exports.edit = async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) { req.flash('error', 'Category not found.'); return res.redirect('/categories'); }
    res.render('categories/edit', { title: 'Edit Category', category });
  } catch (err) {
    req.flash('error', 'Failed to load category.');
    res.redirect('/categories');
  }
};

// ── PUT /categories/:id ───────────────────────────────────────────────────────
exports.update = async (req, res) => {
  const { name, description, sortOrder, isActive } = req.body;
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) { req.flash('error', 'Category not found.'); return res.redirect('/categories'); }
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    await category.update({ name: name.trim(), slug, description, sortOrder: parseInt(sortOrder) || 0, isActive: isActive === '1' });
    req.flash('success', `Category "${name}" updated.`);
    res.redirect('/categories');
  } catch (err) {
    req.flash('error', 'Failed to update category.');
    res.redirect(`/categories/${req.params.id}/edit`);
  }
};

// ── DELETE /categories/:id ────────────────────────────────────────────────────
exports.destroy = async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) { req.flash('error', 'Category not found.'); return res.redirect('/categories'); }
    const productCount = await Product.count({ where: { categoryId: category.id } });
    if (productCount > 0) {
      req.flash('error', `Cannot delete: ${productCount} product(s) use this category.`);
      return res.redirect('/categories');
    }
    await category.destroy();
    req.flash('success', 'Category deleted.');
    res.redirect('/categories');
  } catch (err) {
    req.flash('error', 'Failed to delete category.');
    res.redirect('/categories');
  }
};
