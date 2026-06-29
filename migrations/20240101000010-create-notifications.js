'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Notifications', {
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
        onDelete  : 'CASCADE',
      },
      type: {
        type     : Sequelize.ENUM(
          'low_stock',
          'new_sale',
          'procurement_received',
          'system',
          'shift_open',
          'shift_close',
          'variance_alert',
        ),
        allowNull: false,
      },
      title: {
        type     : Sequelize.STRING(200),
        allowNull: false,
      },
      message: {
        type     : Sequelize.TEXT,
        allowNull: false,
      },
      isRead: {
        type        : Sequelize.BOOLEAN,
        allowNull   : false,
        defaultValue: false,
      },
      readAt: {
        type     : Sequelize.DATE,
        allowNull: true,
      },
      link: {
        type     : Sequelize.STRING(255),
        allowNull: true,
      },
      metadata: {
        type     : Sequelize.JSON,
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

    await queryInterface.addIndex('Notifications', ['userId'],  { name: 'notifications_user_idx' });
    await queryInterface.addIndex('Notifications', ['isRead'],  { name: 'notifications_read_idx' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('Notifications');
  },
};
