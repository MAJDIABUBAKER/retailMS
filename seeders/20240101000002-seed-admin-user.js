'use strict';

const bcrypt = require('bcryptjs');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();

    // Fetch Director role id dynamically
    const [roles] = await queryInterface.sequelize.query(
      `SELECT id FROM "Roles" WHERE name = 'Director' LIMIT 1;`,
    );

    if (!roles.length) {
      throw new Error('Director role not found. Run the roles seeder first.');
    }

    const directorRoleId = roles[0].id;
    const hashedPassword = await bcrypt.hash('Admin@1234', 12);

    await queryInterface.bulkInsert('"Users"', [
      {
        firstName           : 'System',
        lastName            : 'Admin',
        email               : 'admin@retailms.com',
        password            : hashedPassword,
        phone               : '+256700000000',
        branchName          : null,
        avatarUrl           : null,
        roleId              : directorRoleId,
        isActive            : true,
        lastLoginAt         : null,
        passwordResetToken  : null,
        passwordResetExpires: null,
        createdAt           : now,
        updatedAt           : now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('Users', {
      email: 'admin@retailms.com',
    });
  },
};
