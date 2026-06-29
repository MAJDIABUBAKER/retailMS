'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Sales', {
      id: {
        type         : Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey   : true,
      },
      invoiceNo: {
        type     : Sequelize.STRING(60),
        allowNull: false,
        unique   : true,
      },
      salesAgentId: {
        type      : Sequelize.INTEGER.UNSIGNED,
        allowNull : false,
        references: { model: 'Users', key: 'id' },
        onUpdate  : 'CASCADE',
        onDelete  : 'RESTRICT',
      },
      branchName: {
        type     : Sequelize.STRING(120),
        allowNull: false,
      },
      customerName: {
        type        : Sequelize.STRING(150),
        allowNull   : true,
        defaultValue: 'Walk-in Customer',
      },
      customerPhone: {
        type     : Sequelize.STRING(20),
        allowNull: true,
      },
      subtotal: {
        type     : Sequelize.DECIMAL(14, 2),
        allowNull: false,
      },
      discountAmount: {
        type        : Sequelize.DECIMAL(12, 2),
        allowNull   : false,
        defaultValue: 0.00,
      },
      taxAmount: {
        type        : Sequelize.DECIMAL(12, 2),
        allowNull   : false,
        defaultValue: 0.00,
      },
      totalAmount: {
        type     : Sequelize.DECIMAL(14, 2),
        allowNull: false,
      },
      amountPaid: {
        type     : Sequelize.DECIMAL(14, 2),
        allowNull: false,
      },
      changeGiven: {
        type        : Sequelize.DECIMAL(12, 2),
        allowNull   : false,
        defaultValue: 0.00,
      },
      paymentMethod: {
        type        : Sequelize.ENUM('cash', 'card', 'mobile_money', 'bank_transfer', 'credit'),
        allowNull   : false,
        defaultValue: 'cash',
      },
      status: {
        type        : Sequelize.ENUM('completed', 'refunded', 'void'),
        allowNull   : false,
        defaultValue: 'completed',
      },
      notes: {
        type     : Sequelize.TEXT,
        allowNull: true,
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

    await queryInterface.addIndex('Sales', ['invoiceNo'],    { unique: true, name: 'sales_invoice_unique' });
    await queryInterface.addIndex('Sales', ['salesAgentId'], { name: 'sales_agent_idx' });
    await queryInterface.addIndex('Sales', ['branchName'],   { name: 'sales_branch_idx' });
    await queryInterface.addIndex('Sales', ['createdAt'],    { name: 'sales_date_idx' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('Sales');
  },
};
