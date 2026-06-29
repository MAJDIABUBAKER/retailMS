'use strict';

module.exports = (sequelize, DataTypes) => {
  const SaleItem = sequelize.define('SaleItem', {
    id: {
      type         : DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey   : true,
    },
    saleId: {
      type      : DataTypes.INTEGER.UNSIGNED,
      allowNull : false,
      references: { model: 'Sales', key: 'id' },
    },
    productId: {
      type      : DataTypes.INTEGER.UNSIGNED,
      allowNull : false,
      references: { model: 'Products', key: 'id' },
    },
    productName: {
      type     : DataTypes.STRING(200),
      allowNull: false,
      comment  : 'Snapshot of product name at time of sale.',
    },
    productSku: {
      type     : DataTypes.STRING(60),
      allowNull: false,
    },
    quantity: {
      type     : DataTypes.INTEGER,
      allowNull: false,
      validate : { min: 1 },
    },
    unitPrice: {
      type     : DataTypes.DECIMAL(12, 2),
      allowNull: false,
      validate : { min: 0 },
    },
    discountPct: {
      type        : DataTypes.DECIMAL(5, 2),
      allowNull   : false,
      defaultValue: 0.00,
      comment     : 'Line-level discount percentage.',
    },
    taxRate: {
      type        : DataTypes.DECIMAL(5, 2),
      allowNull   : false,
      defaultValue: 0.00,
    },
    lineTotal: {
      type     : DataTypes.DECIMAL(14, 2),
      allowNull: false,
    },
  }, {
    tableName : 'SaleItems',
    timestamps: true,

    hooks: {
      beforeValidate: (item) => {
        if (item.quantity && item.unitPrice) {
          const discount = parseFloat(item.discountPct || 0) / 100;
          const tax      = parseFloat(item.taxRate || 0) / 100;
          const base     = parseFloat(item.quantity) * parseFloat(item.unitPrice);
          item.lineTotal = base * (1 - discount) * (1 + tax);
        }
      },
    },
  });

  SaleItem.associate = (models) => {
    SaleItem.belongsTo(models.Sale, {
      foreignKey: 'saleId',
      as        : 'sale',
    });

    SaleItem.belongsTo(models.Product, {
      foreignKey: 'productId',
      as        : 'product',
    });
  };

  return SaleItem;
};
