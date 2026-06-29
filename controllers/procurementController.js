'use strict';

const { Procurement, Product, User, Inventory, Notification } = require('../models');
const { Op } = require('sequelize');

// ── GET /procurements ─────────────────────────────────────────────────────────
exports.index = async (req, res) => {
  try {
    const currentUser  = req.session.user;
    const isDirector   = currentUser.roleName === 'Director';
    const branchFilter = isDirector ? {} : { branchName: currentUser.branchName };
    const { status, search } = req.query;

    const where = { ...branchFilter };
    if (status) where.status = status;

    const procurements = await Procurement.findAll({
      where,
      include: [
        { model: Product, as: 'product', attributes: ['id', 'name', 'sku'] },
        { model: User,    as: 'creator', attributes: ['id', 'firstName', 'lastName'] },
      ],
      order: [['createdAt', 'DESC']],
    });

    const products = await Product.findAll({ where: { isActive: true }, order: [['name', 'ASC']] });

    res.render('procurements/index', {
      title       : 'Procurement',
      procurements,
      products,
      filters     : { status: status || '', search: search || '' },
      isDirector,
    });
  } catch (err) {
    console.error('[ProcurementController] index:', err);
    req.flash('error', 'Failed to load procurements.');
    res.redirect('/dashboard');
  }
};

// ── GET /procurements/create ──────────────────────────────────────────────────
exports.create = async (req, res) => {
  try {
    const products = await Product.findAll({ where: { isActive: true }, order: [['name', 'ASC']] });
    res.render('procurements/create', { title: 'New Purchase Order', products });
  } catch (err) {
    req.flash('error', 'Failed to load form.');
    res.redirect('/procurements');
  }
};

// ── POST /procurements ────────────────────────────────────────────────────────
exports.store = async (req, res) => {
  const { productId, supplierName, quantity, unitCost, branchName, notes } = req.body;
  try {
    const qty      = parseInt(quantity);
    const cost     = parseFloat(unitCost);
    const totalCost = qty * cost;

    const proc = await Procurement.create({
      productId,
      supplierName  : supplierName || null,
      quantity      : qty,
      unitCost      : cost,
      totalCost,
      branchName    : branchName || req.session.user.branchName || 'Main Branch',
      notes         : notes || null,
      createdBy     : req.session.userId,
      status        : 'pending',
    });

    req.flash('success', `Purchase Order ${proc.referenceNo} created.`);
    res.redirect('/procurements');
  } catch (err) {
    console.error('[ProcurementController] store:', err);
    req.flash('error', 'Failed to create purchase order: ' + err.message);
    res.redirect('/procurements/create');
  }
};

// ── GET /procurements/:id ─────────────────────────────────────────────────────
exports.show = async (req, res) => {
  try {
    const procurement = await Procurement.findByPk(req.params.id, {
      include: [
        { model: Product, as: 'product' },
        { model: User,    as: 'creator', attributes: ['firstName', 'lastName', 'email'] },
      ],
    });
    if (!procurement) { req.flash('error', 'Purchase order not found.'); return res.redirect('/procurements'); }
    res.render('procurements/show', { title: `PO: ${procurement.referenceNo}`, procurement });
  } catch (err) {
    req.flash('error', 'Failed to load purchase order.');
    res.redirect('/procurements');
  }
};

// ── POST /procurements/:id/receive ────────────────────────────────────────────
exports.receive = async (req, res) => {
  try {
    const procurement = await Procurement.findByPk(req.params.id, {
      include: [{ model: Product, as: 'product' }],
    });
    if (!procurement) { req.flash('error', 'Purchase order not found.'); return res.redirect('/procurements'); }
    if (procurement.status !== 'pending') {
      req.flash('error', 'Only pending orders can be received.');
      return res.redirect('/procurements');
    }

    // Mark as received
    await procurement.update({ status: 'received', receivedAt: new Date() });

    // Update inventory
    const [inventory] = await Inventory.findOrCreate({
      where   : { productId: procurement.productId, branchName: procurement.branchName },
      defaults: { quantityOnHand: 0, quantityReserved: 0 },
    });
    const newQty = inventory.quantityOnHand + procurement.quantity;
    await inventory.update({ quantityOnHand: newQty, lastRestockedAt: new Date() });

    // Notify Director(s)
    const directors = await User.findAll({
      include: [{ association: 'role', where: { name: 'Director' } }],
    });
    await Promise.all(directors.map(d =>
      Notification.create({
        userId  : d.id,
        type    : 'procurement_received',
        title   : 'Stock Received',
        message : `${procurement.quantity} unit(s) of ${procurement.product.name} received at ${procurement.branchName}. New stock: ${newQty}.`,
        link    : `/procurements/${procurement.id}`,
        metadata: { procurementId: procurement.id, productId: procurement.productId },
      })
    ));

    req.flash('success', `PO ${procurement.referenceNo} received. Inventory updated (+${procurement.quantity} units).`);
    res.redirect('/procurements');
  } catch (err) {
    console.error('[ProcurementController] receive:', err);
    req.flash('error', 'Failed to receive purchase order: ' + err.message);
    res.redirect('/procurements');
  }
};

// ── POST /procurements/:id/cancel ─────────────────────────────────────────────
exports.cancel = async (req, res) => {
  try {
    const procurement = await Procurement.findByPk(req.params.id);
    if (!procurement) { req.flash('error', 'Purchase order not found.'); return res.redirect('/procurements'); }
    if (procurement.status !== 'pending') {
      req.flash('error', 'Only pending orders can be cancelled.');
      return res.redirect('/procurements');
    }
    await procurement.update({ status: 'cancelled' });
    req.flash('success', `PO ${procurement.referenceNo} cancelled.`);
    res.redirect('/procurements');
  } catch (err) {
    req.flash('error', 'Failed to cancel purchase order.');
    res.redirect('/procurements');
  }
};
