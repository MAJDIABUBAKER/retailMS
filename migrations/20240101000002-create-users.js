'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Users', {
      id: {
        type         : Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey   : true,
      },
      firstName: {
        type     : Sequelize.STRING(80),
        allowNull: false,
      },
      lastName: {
        type     : Sequelize.STRING(80),
        allowNull: false,
      },
      email: {
        type     : Sequelize.STRING(150),
        allowNull: false,
        unique   : true,
      },
      password: {
        type     : Sequelize.STRING(255),
        allowNull: false,
      },
      phone: {
        type     : Sequelize.STRING(20),
        allowNull: true,
      },
      branchName: {
        type     : Sequelize.STRING(120),
        allowNull: true,
      },
      avatarUrl: {
        type     : Sequelize.STRING(255),
        allowNull: true,
      },
      roleId: {
        type      : Sequelize.INTEGER.UNSIGNED,
        allowNull : false,
        references: { model: 'Roles', key: 'id' },
        onUpdate  : 'CASCADE',
        onDelete  : 'RESTRICT',
      },
      isActive: {
        type        : Sequelize.BOOLEAN,
        allowNull   : false,
        defaultValue: true,
      },
      lastLoginAt: {
        type     : Sequelize.DATE,
        allowNull: true,
      },
      passwordResetToken: {
        type     : Sequelize.STRING(255),
        allowNull: true,
      },
      passwordResetExpires: {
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

    await queryInterface.addIndex('Users', ['email'],       { unique: true, name: 'users_email_unique' });
    await queryInterface.addIndex('Users', ['roleId'],      { name: 'users_role_id_idx' });
    await queryInterface.addIndex('Users', ['branchName'],  { name: 'users_branch_idx' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('Users');
  },
};
