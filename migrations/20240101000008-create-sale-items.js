'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('SaleItems', {
      id: {
        type         : Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey   : true,
      },
      saleId: {
        type      : Sequelize.INTEGER.UNSIGNED,
        allowNull : false,
        references: { model: 'Sales', key: 'id' },
        onUpdate  : 'CASCADE',
        onDelete  : 'CASCADE',
      },
      productId: {
        type      : Sequelize.INTEGER.UNSIGNED,
        allowNull : false,
        references: { model: 'Products', key: 'id' },
        onUpdate  : 'CASCADE',
        onDelete  : 'RESTRICT',
      },
      productName: {
        type     : Sequelize.STRING(200),
        allowNull: false,
      },
      productSku: {
        type     : Sequelize.STRING(60),
        allowNull: false,
      },
      quantity: {
        type     : Sequelize.INTEGER,
        allowNull: false,
      },
      unitPrice: {
        type     : Sequelize.DECIMAL(12, 2),
        allowNull: false,
      },
      discountPct: {
        type        : Sequelize.DECIMAL(5, 2),
        allowNull   : false,
        defaultValue: 0.00,
      },
      taxRate: {
        type        : Sequelize.DECIMAL(5, 2),
        allowNull   : false,
        defaultValue: 0.00,
      },
      lineTotal: {
        type     : Sequelize.DECIMAL(14, 2),
        allowNull: false,
      },
      createdAt: {
        type     : Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type     : Sequelize.DATE,
        allowNull: false,
      },
    });

    await queryInterface.addIndex('SaleItems', ['saleId'],    { name: 'saleitems_sale_idx' });
    await queryInterface.addIndex('SaleItems', ['productId'], { name: 'saleitems_product_idx' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('SaleItems');
  },
};
