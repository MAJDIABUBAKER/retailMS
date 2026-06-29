'use strict';

const { Inventory, Product, Category, Notification, User } = require('../models');
const { Op } = require('sequelize');

// ── GET /inventory ────────────────────────────────────────────────────────────
exports.index = async (req, res) => {
  try {
    const currentUser  = req.session.user;
    const isDirector   = currentUser.roleName === 'Director';
    const branchFilter = isDirector ? {} : { branchName: currentUser.branchName };
    const { search, branch, lowStock } = req.query;

    const productWhere = {};
    if (search) productWhere.name = { [Op.like]: `%${search}%` };

    const inventoryWhere = { ...branchFilter };
    if (branch)   inventoryWhere.branchName = branch;

    let inventories = await Inventory.findAll({
      where  : inventoryWhere,
      include: [{
        model   : Product,
        as      : 'product',
        where   : { isActive: true, ...productWhere },
        required: true,
        include : [{ model: Category, as: 'category', attributes: ['name'] }],
      }],
      order: [['branchName', 'ASC'], [{ model: Product, as: 'product' }, 'name', 'ASC']],
    });

    // Filter low-stock items (quantity <= reorderLevel)
    if (lowStock === '1') {
      inventories = inventories.filter(inv => inv.quantityOnHand <= inv.product.reorderLevel);
    }

    // Get distinct branches (Director only)
    let branches = [];
    if (isDirector) {
      const rows = await Inventory.findAll({ attributes: [['branchName', 'branchName']], group: ['branchName'] });
      branches = rows.map(r => r.branchName);
    }

    res.render('inventory/index', {
      title      : 'Inventory',
      inventories,
      branches,
      filters    : { search: search || '', branch: branch || '', lowStock: lowStock || '' },
      isDirector,
    });
  } catch (err) {
    console.error('[InventoryController] index:', err);
    req.flash('error', 'Failed to load inventory.');
    res.redirect('/dashboard');
  }
};

// ── GET /inventory/adjust/:productId ─────────────────────────────────────────
exports.adjustForm = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.productId, {
      include: [{ model: Category, as: 'category' }],
    });
    if (!product) { req.flash('error', 'Product not found.'); return res.redirect('/inventory'); }

    const branchName = req.session.user.branchName || req.query.branch || 'Main Branch';
    let inventory = await Inventory.findOne({ where: { productId: product.id, branchName } });

    if (!inventory) {
      inventory = await Inventory.create({ productId: product.id, branchName, quantityOnHand: 0 });
    }

    res.render('inventory/adjust', { title: 'Adjust Stock', product, inventory, branchName });
  } catch (err) {
    console.error('[InventoryController] adjustForm:', err);
    req.flash('error', 'Failed to load adjustment form.');
    res.redirect('/inventory');
  }
};

// ── POST /inventory/adjust ────────────────────────────────────────────────────
exports.adjust = async (req, res) => {
  const { productId, branchName, adjustmentType, quantity, reason } = req.body;
  const qty = parseInt(quantity);

  if (!qty || qty <= 0) {
    req.flash('error', 'Quantity must be a positive number.');
    return res.redirect(`/inventory/adjust/${productId}?branch=${branchName}`);
  }

  try {
    let [inventory] = await Inventory.findOrCreate({
      where   : { productId, branchName },
      defaults: { quantityOnHand: 0, quantityReserved: 0 },
    });

    const oldQty = inventory.quantityOnHand;
    let newQty;

    switch (adjustmentType) {
      case 'add'      : newQty = oldQty + qty; break;
      case 'subtract' : newQty = Math.max(0, oldQty - qty); break;
      case 'set'      : newQty = qty; break;
      default         : newQty = oldQty;
    }

    await inventory.update({ quantityOnHand: newQty, lastRestockedAt: adjustmentType === 'add' ? new Date() : inventory.lastRestockedAt });

    const product = await Product.findByPk(productId);

    // Trigger low-stock notification if below reorderLevel
    if (newQty <= product.reorderLevel) {
      const directors = await User.findAll({
        include: [{ association: 'role', where: { name: 'Director' } }],
      });
      const managerNotif = req.session.user.roleName === 'Branch Manager' ? [req.session.userId] : [];
      const recipientIds = [...directors.map(d => d.id), ...managerNotif];

      await Promise.all(recipientIds.map(uid =>
        Notification.create({
          userId  : uid,
          type    : 'low_stock',
          title   : 'Low Stock Alert',
          message : `${product.name} at ${branchName} is low: ${newQty} unit(s) remaining (reorder level: ${product.reorderLevel}).`,
          link    : `/inventory`,
          metadata: { productId, branchName, quantity: newQty },
        })
      ));
    }

    req.flash('success', `Stock for "${product.name}" updated: ${oldQty} → ${newQty} (${branchName}).`);
    res.redirect('/inventory');
  } catch (err) {
    console.error('[InventoryController] adjust:', err);
    req.flash('error', 'Failed to adjust stock: ' + err.message);
    res.redirect('/inventory');
  }
};
