const bcrypt = require('bcryptjs');
const db = require('./models');

async function main() {
  try {
    await db.sequelize.authenticate();

    const role = await db.Role.findOne({
      where: { name: 'Director' }
    });

    if (!role) {
      console.log('Role not found!');
      return;
    }

    const hash = await bcrypt.hash('Admin@1234', 12);

    const user = await db.User.findOne({
      where: { email: 'admin@retailms.com' }
    });

    if (user) {
      await user.update({
        password: hash,
        roleId: role.id,
        isActive: true
      });

      console.log('✅ Admin updated!');
    } else {
      await db.User.create({
        firstName: 'System',
        lastName: 'Admin',
        email: 'admin@retailms.com',
        password: hash,
        roleId: role.id,
        isActive: true
      });

      console.log('✅ Admin created!');
    }

    process.exit(0);

  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

main();