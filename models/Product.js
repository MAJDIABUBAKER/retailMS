'use strict';

module.exports = (sequelize, DataTypes) => {
  const Product = sequelize.define('Product', {
    id: {
      type         : DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey   : true,
    },
    sku: {
      type     : DataTypes.STRING(60),
      allowNull: false,
      unique   : true,
      validate : { notEmpty: true },
    },
    barcode: {
      type     : DataTypes.STRING(60),
      allowNull: true,
      unique   : true,
    },
    name: {
      type     : DataTypes.STRING(200),
      allowNull: false,
      validate : { notEmpty: true },
    },
    description: {
      type     : DataTypes.TEXT,
      allowNull: true,
    },
    imageUrl: {
      type     : DataTypes.STRING(255),
      allowNull: true,
    },
    categoryId: {
      type      : DataTypes.INTEGER.UNSIGNED,
      allowNull : false,
      references: { model: 'Categories', key: 'id' },
    },
    costPrice: {
      type    : DataTypes.DECIMAL(12, 2),
      allowNull: false,
      validate: { min: 0 },
    },
    sellingPrice: {
      type    : DataTypes.DECIMAL(12, 2),
      allowNull: false,
      validate: { min: 0 },
    },
    unit: {
      type        : DataTypes.STRING(30),
      allowNull   : false,
      defaultValue: 'piece',
      comment     : 'e.g. piece, kg, litre, box',
    },
    reorderLevel: {
      type        : DataTypes.INTEGER,
      allowNull   : false,
      defaultValue: 10,
      comment     : 'Trigger low-stock notification when stock ≤ this value.',
    },
    isActive: {
      type        : DataTypes.BOOLEAN,
      allowNull   : false,
      defaultValue: true,
    },
    taxRate: {
      type        : DataTypes.DECIMAL(5, 2),
      allowNull   : false,
      defaultValue: 0.00,
      comment     : 'Tax percentage (e.g. 18 = 18%).',
    },
  }, {
    tableName : 'Products',
    timestamps: true,
  });

  Product.associate = (models) => {
    Product.belongsTo(models.Category, {
      foreignKey: 'categoryId',
      as        : 'category',
    });

    Product.hasMany(models.Inventory, {
      foreignKey: 'productId',
      as        : 'inventoryRecords',
    });

    Product.hasMany(models.SaleItem, {
      foreignKey: 'productId',
      as        : 'saleItems',
    });

    Product.hasMany(models.Procurement, {
      foreignKey: 'productId',
      as        : 'procurements',
    });
  };

  return Product;
};
