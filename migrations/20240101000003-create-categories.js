'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Categories', {
      id: {
        type         : Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey   : true,
      },
      name: {
        type     : Sequelize.STRING(100),
        allowNull: false,
        unique   : true,
      },
      slug: {
        type     : Sequelize.STRING(110),
        allowNull: false,
        unique   : true,
      },
      description: {
        type     : Sequelize.TEXT,
        allowNull: true,
      },
      imageUrl: {
        type     : Sequelize.STRING(255),
        allowNull: true,
      },
      isActive: {
        type        : Sequelize.BOOLEAN,
        allowNull   : false,
        defaultValue: true,
      },
      sortOrder: {
        type        : Sequelize.INTEGER,
        allowNull   : false,
        defaultValue: 0,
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
  },

  async down(queryInterface) {
    await queryInterface.dropTable('Categories');
  },
};
