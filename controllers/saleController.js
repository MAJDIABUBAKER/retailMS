'use strict';

const { Sale, SaleItem, Product, Inventory, User, CashierBalance, Notification, Sequelize } = require('../models');
const { Op } = require('sequelize');

// ── GET /sales ────────────────────────────────────────────────────────────────
exports.index = async (req, res) => {
  try {
    const currentUser  = req.session.user;
    const isDirector   = currentUser.roleName === 'Director';
    const branchFilter = isDirector ? {} : { branchName: currentUser.branchName };
    const { from, to, status, method } = req.query;

    const where = { ...branchFilter };
    if (status) where.status = status;
    if (method) where.paymentMethod = method;
    if (from || to) {
      where.createdAt = {};
      if (from) where.createdAt[Op.gte] = new Date(from + 'T00:00:00');
      if (to)   where.createdAt[Op.lte] = new Date(to   + 'T23:59:59');
    }

    const sales = await Sale.findAll({
      where,
      include: [{ model: User, as: 'salesAgent', attributes: ['firstName', 'lastName'] }],
      order  : [['createdAt', 'DESC']],
      limit  : 100,
    });

    res.render('sales/index', {
      title  : 'Sales',
      sales,
      filters: { from: from || '', to: to || '', status: status || '', method: method || '' },
      isDirector,
    });
  } catch (err) {
    console.error('[SaleController] index:', err);
    req.flash('error', 'Failed to load sales.');
    res.redirect('/dashboard');
  }
};

// ── GET /sales/new ────────────────────────────────────────────────────────────
exports.newSale = async (req, res) => {
  try {
    const currentUser = req.session.user;
    const branchName  = currentUser.branchName || 'Main Branch';

    // Check for open shift
    const openShift = await CashierBalance.findOne({
      where: { userId: currentUser.id, branchName, status: 'open' },
    });

    const products = await Product.findAll({
      where  : { isActive: true },
      include: [{
        model   : Inventory,
        as      : 'inventoryRecords',
        where   : { branchName },
        required: false,
      }],
      order: [['name', 'ASC']],
    });

    res.render('sales/new', {
      title     : 'New Sale',
      products,
      branchName,
      openShift : openShift || null,
    });
  } catch (err) {
    console.error('[SaleController] newSale:', err);
    req.flash('error', 'Failed to load POS.');
    res.redirect('/sales');
  }
};

// ── POST /sales ───────────────────────────────────────────────────────────────
exports.store = async (req, res) => {
  const {
    customerName, customerPhone, paymentMethod, amountPaid,
    discountAmount, taxAmount, notes,
    items, // JSON string: [{productId, quantity, unitPrice, discountPct, taxRate}]
  } = req.body;

  const currentUser = req.session.user;
  const branchName  = currentUser.branchName || 'Main Branch';

  let parsedItems;
  try {
    parsedItems = typeof items === 'string' ? JSON.parse(items) : items;
  } catch {
    req.flash('error', 'Invalid cart data.');
    return res.redirect('/sales/new');
  }

  if (!parsedItems || parsedItems.length === 0) {
    req.flash('error', 'Cart is empty. Add at least one item.');
    return res.redirect('/sales/new');
  }

  const t = await Sale.sequelize.transaction();
  try {
    // Calculate totals
    let subtotal = 0;
    const lineItems = [];

    for (const item of parsedItems) {
      const product = await Product.findByPk(item.productId, { transaction: t });
      if (!product) throw new Error(`Product #${item.productId} not found.`);

      const qty  = parseInt(item.quantity);
      const price = parseFloat(item.unitPrice || product.sellingPrice);
      const discPct = parseFloat(item.discountPct || 0);
      const taxRt   = parseFloat(item.taxRate   || product.taxRate || 0);
      const lineTotal = qty * price * (1 - discPct / 100) * (1 + taxRt / 100);

      subtotal += qty * price;
      lineItems.push({ product, qty, price, discPct, taxRt, lineTotal });

      // Deduct inventory
      const inv = await Inventory.findOne({ where: { productId: product.id, branchName }, transaction: t });
      if (!inv || inv.quantityOnHand < qty) {
        throw new Error(`Insufficient stock for "${product.name}". Available: ${inv ? inv.quantityOnHand : 0}.`);
      }
      await inv.update({ quantityOnHand: inv.quantityOnHand - qty }, { transaction: t });
    }

    const discount = parseFloat(discountAmount) || 0;
    const tax      = parseFloat(taxAmount)      || 0;
    const total    = Math.max(0, subtotal - discount + tax);
    const paid     = parseFloat(amountPaid)     || 0;
    const change   = Math.max(0, paid - total);

    // Create sale
    const sale = await Sale.create({
      salesAgentId  : currentUser.id,
      branchName,
      customerName  : customerName || 'Walk-in Customer',
      customerPhone : customerPhone || null,
      subtotal,
      discountAmount: discount,
      taxAmount     : tax,
      totalAmount   : total,
      amountPaid    : paid,
      changeGiven   : change,
      paymentMethod : paymentMethod || 'cash',
      notes         : notes || null,
      status        : 'completed',
    }, { transaction: t });

    // Create sale items
    await SaleItem.bulkCreate(
      lineItems.map(li => ({
        saleId      : sale.id,
        productId   : li.product.id,
        productName : li.product.name,
        productSku  : li.product.sku,
        quantity    : li.qty,
        unitPrice   : li.price,
        discountPct : li.discPct,
        taxRate     : li.taxRt,
        lineTotal   : li.lineTotal,
      })),
      { transaction: t }
    );

    // Update cashier balance (if shift is open)
    const openShift = await CashierBalance.findOne({
      where: { userId: currentUser.id, branchName, status: 'open' },
      transaction: t,
    });
    if (openShift) {
      await openShift.update({ totalSales: parseFloat(openShift.totalSales) + total }, { transaction: t });
    }

    await t.commit();

    req.flash('success', `Invoice ${sale.invoiceNo} created. Change: ${change.toFixed(2)}.`);
    res.redirect(`/sales/${sale.id}`);
  } catch (err) {
    await t.rollback();
    console.error('[SaleController] store:', err);
    req.flash('error', err.message || 'Failed to process sale.');
    res.redirect('/sales/new');
  }
};

// ── GET /sales/:id ────────────────────────────────────────────────────────────
exports.show = async (req, res) => {
  try {
    const sale = await Sale.findByPk(req.params.id, {
      include: [
        { model: User,     as: 'salesAgent', attributes: ['firstName', 'lastName', 'email'] },
        { model: SaleItem, as: 'items',
          include: [{ model: Product, as: 'product', attributes: ['name', 'sku', 'imageUrl'] }] },
      ],
    });
    if (!sale) { req.flash('error', 'Sale not found.'); return res.redirect('/sales'); }
    res.render('sales/show', { title: `Invoice ${sale.invoiceNo}`, sale });
  } catch (err) {
    req.flash('error', 'Failed to load sale.');
    res.redirect('/sales');
  }
};

// ── POST /sales/:id/void ──────────────────────────────────────────────────────
exports.voidSale = async (req, res) => {
  const t = await Sale.sequelize.transaction();
  try {
    const sale = await Sale.findByPk(req.params.id, {
      include: [{ model: SaleItem, as: 'items' }],
      transaction: t,
    });
    if (!sale) { await t.rollback(); req.flash('error', 'Sale not found.'); return res.redirect('/sales'); }
    if (sale.status !== 'completed') {
      await t.rollback();
      req.flash('error', 'Only completed sales can be voided.');
      return res.redirect('/sales');
    }

    await sale.update({ status: 'void' }, { transaction: t });

    // Restore inventory
    for (const item of sale.items) {
      const inv = await Inventory.findOne({ where: { productId: item.productId, branchName: sale.branchName }, transaction: t });
      if (inv) await inv.update({ quantityOnHand: inv.quantityOnHand + item.quantity }, { transaction: t });
    }

    // Update cashier balance
    const openShift = await CashierBalance.findOne({
      where: { userId: req.session.userId, branchName: sale.branchName, status: 'open' },
      transaction: t,
    });
    if (openShift) {
      await openShift.update({ totalSales: Math.max(0, parseFloat(openShift.totalSales) - parseFloat(sale.totalAmount)) }, { transaction: t });
    }

    await t.commit();
    req.flash('success', `Invoice ${sale.invoiceNo} voided. Stock restored.`);
    res.redirect('/sales');
  } catch (err) {
    await t.rollback();
    console.error('[SaleController] voidSale:', err);
    req.flash('error', 'Failed to void sale.');
    res.redirect('/sales');
  }
};
