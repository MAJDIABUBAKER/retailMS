'use strict';

module.exports = (sequelize, DataTypes) => {
  const Procurement = sequelize.define('Procurement', {
    id: {
      type         : DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey   : true,
    },
    referenceNo: {
      type     : DataTypes.STRING(60),
      allowNull: false,
      unique   : true,
      comment  : 'Auto-generated purchase order reference.',
    },
    productId: {
      type      : DataTypes.INTEGER.UNSIGNED,
      allowNull : false,
      references: { model: 'Products', key: 'id' },
    },
    supplierId: {
      type     : DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      comment  : 'FK to Suppliers table (future extension).',
    },
    supplierName: {
      type     : DataTypes.STRING(150),
      allowNull: true,
    },
    quantity: {
      type     : DataTypes.INTEGER,
      allowNull: false,
      validate : { min: 1 },
    },
    unitCost: {
      type     : DataTypes.DECIMAL(12, 2),
      allowNull: false,
      validate : { min: 0 },
    },
    totalCost: {
      type     : DataTypes.DECIMAL(14, 2),
      allowNull: false,
      validate : { min: 0 },
    },
    branchName: {
      type     : DataTypes.STRING(120),
      allowNull: true,
    },
    status: {
      type        : DataTypes.ENUM('pending', 'received', 'cancelled'),
      allowNull   : false,
      defaultValue: 'pending',
    },
    notes: {
      type     : DataTypes.TEXT,
      allowNull: true,
    },
    receivedAt: {
      type     : DataTypes.DATE,
      allowNull: true,
    },
    createdBy: {
      type      : DataTypes.INTEGER.UNSIGNED,
      allowNull : false,
      references: { model: 'Users', key: 'id' },
    },
  }, {
    tableName : 'Procurements',
    timestamps: true,

    hooks: {
      beforeValidate: (proc) => {
        if (!proc.referenceNo) {
          proc.referenceNo = `PO-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        }
        if (proc.quantity && proc.unitCost) {
          proc.totalCost = parseFloat(proc.quantity) * parseFloat(proc.unitCost);
        }
      },
    },
  });

  Procurement.associate = (models) => {
    Procurement.belongsTo(models.Product, {
      foreignKey: 'productId',
      as        : 'product',
    });

    Procurement.belongsTo(models.User, {
      foreignKey: 'createdBy',
      as        : 'creator',
    });
  };

  return Procurement;
};
