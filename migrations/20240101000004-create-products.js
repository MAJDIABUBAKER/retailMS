'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Products', {
      id: {
        type         : Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey   : true,
      },
      sku: {
        type     : Sequelize.STRING(60),
        allowNull: false,
        unique   : true,
      },
      barcode: {
        type     : Sequelize.STRING(60),
        allowNull: true,
        unique   : true,
      },
      name: {
        type     : Sequelize.STRING(200),
        allowNull: false,
      },
      description: {
        type     : Sequelize.TEXT,
        allowNull: true,
      },
      imageUrl: {
        type     : Sequelize.STRING(255),
        allowNull: true,
      },
      categoryId: {
        type      : Sequelize.INTEGER.UNSIGNED,
        allowNull : false,
        references: { model: 'Categories', key: 'id' },
        onUpdate  : 'CASCADE',
        onDelete  : 'RESTRICT',
      },
      costPrice: {
        type     : Sequelize.DECIMAL(12, 2),
        allowNull: false,
      },
      sellingPrice: {
        type     : Sequelize.DECIMAL(12, 2),
        allowNull: false,
      },
      unit: {
        type        : Sequelize.STRING(30),
        allowNull   : false,
        defaultValue: 'piece',
      },
      reorderLevel: {
        type        : Sequelize.INTEGER,
        allowNull   : false,
        defaultValue: 10,
      },
      isActive: {
        type        : Sequelize.BOOLEAN,
        allowNull   : false,
        defaultValue: true,
      },
      taxRate: {
        type        : Sequelize.DECIMAL(5, 2),
        allowNull   : false,
        defaultValue: 0.00,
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

    await queryInterface.addIndex('Products', ['sku'],        { unique: true, name: 'products_sku_unique' });
    await queryInterface.addIndex('Products', ['categoryId'], { name: 'products_category_idx' });
    await queryInterface.addIndex('Products', ['name'],       { name: 'products_name_idx' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('Products');
  },
};
