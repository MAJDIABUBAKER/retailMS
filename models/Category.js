'use strict';

module.exports = (sequelize, DataTypes) => {
  const Category = sequelize.define('Category', {
    id: {
      type         : DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey   : true,
    },
    name: {
      type     : DataTypes.STRING(100),
      allowNull: false,
      unique   : true,
      validate : { notEmpty: true, len: [2, 100] },
    },
    slug: {
      type     : DataTypes.STRING(110),
      allowNull: false,
      unique   : true,
    },
    description: {
      type     : DataTypes.TEXT,
      allowNull: true,
    },
    imageUrl: {
      type     : DataTypes.STRING(255),
      allowNull: true,
    },
    isActive: {
      type        : DataTypes.BOOLEAN,
      allowNull   : false,
      defaultValue: true,
    },
    sortOrder: {
      type        : DataTypes.INTEGER,
      allowNull   : false,
      defaultValue: 0,
    },
  }, {
    tableName : 'Categories',
    timestamps: true,

    hooks: {
      beforeValidate: (category) => {
        if (category.name && !category.slug) {
          category.slug = category.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
        }
      },
    },
  });

  Category.associate = (models) => {
    Category.hasMany(models.Product, {
      foreignKey: 'categoryId',
      as        : 'products',
    });
  };

  return Category;
};
