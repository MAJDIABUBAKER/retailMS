'use strict';

const bcrypt = require('bcryptjs');

module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    firstName: {
      type: DataTypes.STRING(80),
      allowNull: false,
      validate: { notEmpty: true },
    },

    lastName: {
      type: DataTypes.STRING(80),
      allowNull: false,
      validate: { notEmpty: true },
    },

    email: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true,
      validate: { isEmail: { msg: 'Must be a valid email address.' } },
    },

    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },

    phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },

    branchName: {
      type: DataTypes.STRING(120),
      allowNull: true,
      comment: 'Branch the user belongs to (null for Director).',
    },

    avatarUrl: {
      type: DataTypes.STRING(255),
      allowNull: true,
      defaultValue: null,
    },

    roleId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'Roles', key: 'id' },
    },

    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },

    lastLoginAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    passwordResetToken: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },

    passwordResetExpires: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  }, {
    tableName: 'Users',
    timestamps: true,

    // Default: NEVER return sensitive fields
    defaultScope: {
      attributes: { exclude: ['password', 'passwordResetToken', 'passwordResetExpires'] },
    },

    // Used ONLY for login/auth
    scopes: {
      withPassword: {
        attributes: { include: ['password'] },
      },
    },

    hooks: {
      // Hash password on create
      beforeCreate: async (user) => {
        if (user.password) {
          user.password = await bcrypt.hash(user.password, 12);
        }
      },

      // Hash password on update if changed
      beforeUpdate: async (user) => {
        if (user.changed('password')) {
          user.password = await bcrypt.hash(user.password, 12);
        }
      },
    },
  });

  // ── Instance Methods ────────────────────────────────

  User.prototype.comparePassword = async function (plainText) {
    if (!this.password) return false;
    return bcrypt.compare(plainText, this.password);
  };

  User.prototype.getFullName = function () {
    return `${this.firstName} ${this.lastName}`;
  };

  // ── Associations ────────────────────────────────

  User.associate = (models) => {
    User.belongsTo(models.Role, {
      foreignKey: 'roleId',
      as: 'role',
    });

    User.hasMany(models.Sale, {
      foreignKey: 'salesAgentId',
      as: 'sales',
    });

    User.hasMany(models.Procurement, {
      foreignKey: 'createdBy',
      as: 'procurements',
    });

    User.hasMany(models.CashierBalance, {
      foreignKey: 'userId',
      as: 'cashierBalances',
    });

    User.hasMany(models.Notification, {
      foreignKey: 'userId',
      as: 'notifications',
    });
  };

  return User;
};