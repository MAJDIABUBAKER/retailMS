'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();

    const directorPermissions = {
      dashboard   : ['read'],
      users       : ['read', 'write', 'delete'],
      roles       : ['read', 'write', 'delete'],
      categories  : ['read', 'write', 'delete'],
      products    : ['read', 'write', 'delete'],
      procurements: ['read', 'write', 'delete', 'approve'],
      inventory   : ['read', 'write'],
      sales       : ['read', 'write', 'void', 'refund'],
      cashier     : ['read', 'write', 'close'],
      reports     : ['read', 'export'],
      notifications: ['read', 'write'],
    };

    const branchManagerPermissions = {
      dashboard   : ['read'],
      users       : ['read', 'write'],
      categories  : ['read'],
      products    : ['read', 'write'],
      procurements: ['read', 'write'],
      inventory   : ['read', 'write'],
      sales       : ['read', 'write', 'void', 'refund'],
      cashier     : ['read', 'write', 'close'],
      reports     : ['read'],
      notifications: ['read'],
    };

    const salesAgentPermissions = {
      dashboard   : ['read'],
      products    : ['read'],
      inventory   : ['read'],
      sales       : ['read', 'write'],
      cashier     : ['read'],
      notifications: ['read'],
    };

    await queryInterface.bulkInsert('"Roles"', [
      {
        name       : 'Director',
        description: 'System-wide administrator with full access to all branches and reports.',
        permissions: JSON.stringify(directorPermissions),
        isActive   : true,
        createdAt  : now,
        updatedAt  : now,
      },
      {
        name       : 'Branch Manager',
        description: 'Manages a single branch: staff, stock, procurement, and daily reports.',
        permissions: JSON.stringify(branchManagerPermissions),
        isActive   : true,
        createdAt  : now,
        updatedAt  : now,
      },
      {
        name       : 'Sales Agent',
        description: 'Front-line cashier: processes sales, views inventory, manages own shift.',
        permissions: JSON.stringify(salesAgentPermissions),
        isActive   : true,
        createdAt  : now,
        updatedAt  : now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('"Roles"', {
      name: ['Director', 'Branch Manager', 'Sales Agent'],
    });
  },
};
