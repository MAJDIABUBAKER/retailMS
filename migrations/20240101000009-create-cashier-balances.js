'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('CashierBalances', {
      id: {
        type         : Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey   : true,
      },
      userId: {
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
      shiftDate: {
        type     : Sequelize.DATEONLY,
        allowNull: false,
      },
      openingBalance: {
        type        : Sequelize.DECIMAL(14, 2),
        allowNull   : false,
        defaultValue: 0.00,
      },
      closingBalance: {
        type     : Sequelize.DECIMAL(14, 2),
        allowNull: true,
      },
      totalSales: {
        type        : Sequelize.DECIMAL(14, 2),
        allowNull   : false,
        defaultValue: 0.00,
      },
      totalRefunds: {
        type        : Sequelize.DECIMAL(12, 2),
        allowNull   : false,
        defaultValue: 0.00,
      },
      cashIn: {
        type        : Sequelize.DECIMAL(12, 2),
        allowNull   : false,
        defaultValue: 0.00,
      },
      cashOut: {
        type        : Sequelize.DECIMAL(12, 2),
        allowNull   : false,
        defaultValue: 0.00,
      },
      status: {
        type        : Sequelize.ENUM('open', 'closed'),
        allowNull   : false,
        defaultValue: 'open',
      },
      notes: {
        type     : Sequelize.TEXT,
        allowNull: true,
      },
      openedAt: {
        type        : Sequelize.DATE,
        allowNull   : false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      closedAt: {
        type     : Sequelize.DATE,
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

    await queryInterface.addIndex('CashierBalances', ['userId'],    { name: 'cashier_balance_user_idx' });
    await queryInterface.addIndex('CashierBalances', ['shiftDate'], { name: 'cashier_balance_date_idx' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('CashierBalances');
  },
};
