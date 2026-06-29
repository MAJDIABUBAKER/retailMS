'use strict';

module.exports = (sequelize, DataTypes) => {
  const Sale = sequelize.define('Sale', {
    id: {
      type         : DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey   : true,
    },
    invoiceNo: {
      type     : DataTypes.STRING(60),
      allowNull: false,
      unique   : true,
    },
    salesAgentId: {
      type      : DataTypes.INTEGER.UNSIGNED,
      allowNull : false,
      references: { model: 'Users', key: 'id' },
    },
    branchName: {
      type     : DataTypes.STRING(120),
      allowNull: false,
    },
    customerName: {
      type        : DataTypes.STRING(150),
      allowNull   : true,
      defaultValue: 'Walk-in Customer',
    },
    customerPhone: {
      type     : DataTypes.STRING(20),
      allowNull: true,
    },
    subtotal: {
      type    : DataTypes.DECIMAL(14, 2),
      allowNull: false,
      validate: { min: 0 },
    },
    discountAmount: {
      type        : DataTypes.DECIMAL(12, 2),
      allowNull   : false,
      defaultValue: 0.00,
      validate    : { min: 0 },
    },
    taxAmount: {
      type        : DataTypes.DECIMAL(12, 2),
      allowNull   : false,
      defaultValue: 0.00,
      validate    : { min: 0 },
    },
    totalAmount: {
      type    : DataTypes.DECIMAL(14, 2),
      allowNull: false,
      validate: { min: 0 },
    },
    amountPaid: {
      type    : DataTypes.DECIMAL(14, 2),
      allowNull: false,
      validate: { min: 0 },
    },
    changeGiven: {
      type        : DataTypes.DECIMAL(12, 2),
      allowNull   : false,
      defaultValue: 0.00,
    },
    paymentMethod: {
      type        : DataTypes.ENUM('cash', 'card', 'mobile_money', 'bank_transfer', 'credit'),
      allowNull   : false,
      defaultValue: 'cash',
    },
    status: {
      type        : DataTypes.ENUM('completed', 'refunded', 'void'),
      allowNull   : false,
      defaultValue: 'completed',
    },
    notes: {
      type     : DataTypes.TEXT,
      allowNull: true,
    },
  }, {
    tableName : 'Sales',
    timestamps: true,

    hooks: {
      beforeValidate: (sale) => {
        if (!sale.invoiceNo) {
          sale.invoiceNo = `INV-${Date.now()}-${Math.floor(Math.random() * 9000) + 1000}`;
        }
        if (sale.amountPaid != null && sale.totalAmount != null) {
          sale.changeGiven = Math.max(
            0,
            parseFloat(sale.amountPaid) - parseFloat(sale.totalAmount),
          );
        }
      },
    },
  });

  Sale.associate = (models) => {
    Sale.belongsTo(models.User, {
      foreignKey: 'salesAgentId',
      as        : 'salesAgent',
    });

    Sale.hasMany(models.SaleItem, {
      foreignKey: 'saleId',
      as        : 'items',
      onDelete  : 'CASCADE',
    });
  };

  return Sale;
};
