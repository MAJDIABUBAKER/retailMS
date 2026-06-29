'use strict';

const { Sale, Product, Inventory, Procurement, User, Notification, Sequelize } = require('../models');
const { Op } = Sequelize;

exports.index = async (req, res) => {
  try {
    const currentUser = req.session.user;
    const roleName    = currentUser.roleName;
    const isDirector  = roleName === 'Director';
    const isManager   = roleName === 'Branch Manager';
    const isAgent     = roleName === 'Sales Agent';

    const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
    const todayEnd   = new Date(); todayEnd.setHours(23, 59, 59, 999);

    const branchFilter = isDirector ? {} : { branchName: currentUser.branchName };

    // ── Common KPIs ──────────────────────────────────────────────
    const [todaySalesCount, todayRevenue, notifications] = await Promise.all([
      Sale.count({
        where: {
          ...branchFilter,
          status   : 'completed',
          createdAt: { [Op.between]: [todayStart, todayEnd] },
        },
      }),
      Sale.sum('totalAmount', {
        where: {
          ...branchFilter,
          status   : 'completed',
          createdAt: { [Op.between]: [todayStart, todayEnd] },
        },
      }),
      Notification.findAll({
        where: { userId: currentUser.id, isRead: false },
        limit: 5,
        order: [['createdAt', 'DESC']],
      }),
    ]);

    // ── Director KPIs ─────────────────────────────────────────────
    let totalProducts     = 0;
    let totalUsers        = 0;
    let pendingProcure    = 0;
    let lowStockCount     = 0;
    let recentSales       = [];
    let branchSummary     = [];

    if (isDirector) {
      [totalProducts, totalUsers, pendingProcure, recentSales] = await Promise.all([
        Product.count({ where: { isActive: true } }),
        User.count({ where: { isActive: true } }),
        Procurement.count({ where: { status: 'pending' } }),
        Sale.findAll({
          limit  : 8,
          order  : [['createdAt', 'DESC']],
          include: [{ model: User, as: 'salesAgent', attributes: ['firstName', 'lastName'] }],
        }),
      ]);

      // Branch summary
      const salesByBranch = await Sale.findAll({
        attributes: [
          'branchName',
          [Sequelize.fn('COUNT', Sequelize.col('id')), 'count'],
          [Sequelize.fn('SUM', Sequelize.col('totalAmount')), 'total'],
        ],
        where : { status: 'completed', createdAt: { [Op.between]: [todayStart, todayEnd] } },
        group : ['branchName'],
      });
      branchSummary = salesByBranch;
    }

    // ── Branch Manager KPIs ───────────────────────────────────────
    let myLowStock     = [];
    let myRecentSales  = [];
    let openShift      = null;

    if (isManager) {
      [myLowStock, myRecentSales, openShift] = await Promise.all([
        Inventory.findAll({
          where  : { branchName: currentUser.branchName },
          include: [{
            model   : Product,
            as      : 'product',
            required: true,
            where   : { isActive: true },
          }],
          limit: 10,
          order: [['quantityOnHand', 'ASC']],
        }),
        Sale.findAll({
          where  : { branchName: currentUser.branchName },
          limit  : 5,
          order  : [['createdAt', 'DESC']],
          include: [{ model: User, as: 'salesAgent', attributes: ['firstName', 'lastName'] }],
        }),
        Sale.count({
          where: {
            branchName: currentUser.branchName,
            status    : 'completed',
            createdAt : { [Op.between]: [todayStart, todayEnd] },
          },
        }),
      ]);

      myLowStock = myLowStock.filter(inv => inv.quantityOnHand <= inv.product.reorderLevel);
    }

    // ── Sales Agent KPIs ──────────────────────────────────────────
    let myTodaySales   = 0;
    let myTodayRevenue = 0;
    let myRecentTrans  = [];

    if (isAgent) {
      [myTodaySales, myTodayRevenue, myRecentTrans] = await Promise.all([
        Sale.count({
          where: {
            salesAgentId: currentUser.id,
            status      : 'completed',
            createdAt   : { [Op.between]: [todayStart, todayEnd] },
          },
        }),
        Sale.sum('totalAmount', {
          where: {
            salesAgentId: currentUser.id,
            status      : 'completed',
            createdAt   : { [Op.between]: [todayStart, todayEnd] },
          },
        }),
        Sale.findAll({
          where  : { salesAgentId: currentUser.id },
          limit  : 5,
          order  : [['createdAt', 'DESC']],
        }),
      ]);
    }

    res.render('dashboard/index', {
      title: 'Dashboard',
      roleName,
      isDirector,
      isManager,
      isAgent,
      kpi: {
        todaySalesCount,
        todayRevenue  : todayRevenue || 0,
        totalProducts,
        totalUsers,
        pendingProcure,
        lowStockCount,
        myTodaySales,
        myTodayRevenue: myTodayRevenue || 0,
      },
      recentSales,
      branchSummary,
      myLowStock,
      myRecentSales,
      myRecentTrans,
      notifications,
    });
  } catch (err) {
    console.error('[DashboardController] error:', err.message);
    res.render('dashboard/index', {
      title         : 'Dashboard',
      roleName      : req.session.user.roleName,
      isDirector    : false,
      isManager     : false,
      isAgent       : false,
      kpi           : {},
      recentSales   : [],
      branchSummary : [],
      myLowStock    : [],
      myRecentSales : [],
      myRecentTrans : [],
      notifications : [],
    });
  }
};