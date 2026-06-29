'use strict';

module.exports = (sequelize, DataTypes) => {
  const Role = sequelize.define('Role', {
    id: {
      type         : DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey   : true,
    },
    name: {
      type     : DataTypes.STRING(50),
      allowNull: false,
      unique   : true,
      validate : {
        notEmpty: { msg: 'Role name cannot be empty.' },
        len     : { args: [2, 50], msg: 'Role name must be 2–50 characters.' },
      },
    },
    description: {
      type     : DataTypes.STRING(255),
      allowNull: true,
    },
    permissions: {
      type     : DataTypes.JSON,
      allowNull: true,
      comment  : 'JSON object mapping resource → [actions] e.g. {"products":["read","write"]}',
    },
    isActive: {
      type        : DataTypes.BOOLEAN,
      allowNull   : false,
      defaultValue: true,
    },
  }, {
    tableName: 'Roles',
    timestamps: true,
  });

  Role.associate = (models) => {
    Role.hasMany(models.User, {
      foreignKey: 'roleId',
      as        : 'users',
    });
  };

  return Role;
};
