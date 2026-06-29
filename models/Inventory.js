'use strict';

module.exports = (sequelize, DataTypes) => {
  const Inventory = sequelize.define('Inventory', {
    id: {
      type         : DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey   : true,
    },
    productId: {
      type      : DataTypes.INTEGER.UNSIGNED,
      allowNull : false,
      references: { model: 'Products', key: 'id' },
    },
    branchName: {
      type     : DataTypes.STRING(120),
      allowNull: false,
      comment  : 'Stock level is tracked per branch.',
    },
    quantityOnHand: {
      type        : DataTypes.INTEGER,
      allowNull   : false,
      defaultValue: 0,
      validate    : { min: 0 },
    },
    quantityReserved: {
      type        : DataTypes.INTEGER,
      allowNull   : false,
      defaultValue: 0,
      validate    : { min: 0 },
      comment     : 'Quantity reserved for pending orders.',
    },
    lastRestockedAt: {
      type     : DataTypes.DATE,
      allowNull: true,
    },
    // Computed: quantityOnHand - quantityReserved  (virtual field)
    quantityAvailable: {
      type: DataTypes.VIRTUAL,
      get() {
        return this.quantityOnHand - this.quantityReserved;
      },
    },
  }, {
    tableName : 'Inventories',
    timestamps: true,
    indexes   : [
      {
        unique: true,
        fields: ['productId', 'branchName'],
        name  : 'inventory_product_branch_unique',
      },
    ],
  });

  Inventory.associate = (models) => {
    Inventory.belongsTo(models.Product, {
      foreignKey: 'productId',
      as        : 'product',
    });
  };

  return Inventory;
};
