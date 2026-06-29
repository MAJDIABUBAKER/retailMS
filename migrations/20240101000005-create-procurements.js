'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Procurements', {
      id: {
        type         : Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey   : true,
      },
      referenceNo: {
        type     : Sequelize.STRING(60),
        allowNull: false,
        unique   : true,
      },
      productId: {
        type      : Sequelize.INTEGER.UNSIGNED,
        allowNull : false,
        references: { model: 'Products', key: 'id' },
        onUpdate  : 'CASCADE',
        onDelete  : 'RESTRICT',
      },
      supplierId: {
        type     : Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
      },
      supplierName: {
        type     : Sequelize.STRING(150),
        allowNull: true,
      },
      quantity: {
        type     : Sequelize.INTEGER,
        allowNull: false,
      },
      unitCost: {
        type     : Sequelize.DECIMAL(12, 2),
        allowNull: false,
      },
      totalCost: {
        type     : Sequelize.DECIMAL(14, 2),
        allowNull: false,
      },
      branchName: {
        type     : Sequelize.STRING(120),
        allowNull: true,
      },
      status: {
        type        : Sequelize.ENUM('pending', 'received', 'cancelled'),
        allowNull   : false,
        defaultValue: 'pending',
      },
      notes: {
        type     : Sequelize.TEXT,
        allowNull: true,
      },
      receivedAt: {
        type     : Sequelize.DATE,
        allowNull: true,
      },
      createdBy: {
        type      : Sequelize.INTEGER.UNSIGNED,
        allowNull : false,
        references: { model: 'Users', key: 'id' },
        onUpdate  : 'CASCADE',
        onDelete  : 'RESTRICT',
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

    await queryInterface.addIndex('Procurements', ['productId'], { name: 'procurements_product_idx' });
    await queryInterface.addIndex('Procurements', ['createdBy'], { name: 'procurements_user_idx' });
    await queryInterface.addIndex('Procurements', ['status'],    { name: 'procurements_status_idx' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('Procurements');
  },
};
