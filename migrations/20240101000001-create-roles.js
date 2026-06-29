'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Roles', {
      id: {
        type         : Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey   : true,
      },
      name: {
        type     : Sequelize.STRING(50),
        allowNull: false,
        unique   : true,
      },
      description: {
        type     : Sequelize.STRING(255),
        allowNull: true,
      },
      permissions: {
        type     : Sequelize.JSON,
        allowNull: true,
      },
      isActive: {
        type        : Sequelize.BOOLEAN,
        allowNull   : false,
        defaultValue: true,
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
    await queryInterface.dropTable('Roles');
  },
};
