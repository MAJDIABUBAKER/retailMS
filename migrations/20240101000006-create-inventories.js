'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Inventories', {
      id: {
        type         : Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey   : true,
      },
      productId: {
        type      : Sequelize.INTEGER.UNSIGNED,
        allowNull : false,
        references: { model: 'Products', key: 'id' },
        onUpdate  : 'CASCADE',
        onDelete  : 'RESTRICT',
      },
      branchName: {
        type     : Sequelize.STRING(120),
        allowNull: false,
      },
      quantityOnHand: {
        type        : Sequelize.INTEGER,
        allowNull   : false,
        defaultValue: 0,
      },
      quantityReserved: {
        type        : Sequelize.INTEGER,
        allowNull   : false,
        defaultValue: 0,
      },
      lastRestockedAt: {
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

    await queryInterface.addIndex(
      'Inventories',
      ['productId', 'branchName'],
      { unique: true, name: 'inventory_product_branch_unique' },
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('Inventories');
  },
};
