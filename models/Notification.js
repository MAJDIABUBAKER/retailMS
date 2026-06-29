'use strict';

module.exports = (sequelize, DataTypes) => {
  const Notification = sequelize.define('Notification', {
    id: {
      type         : DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey   : true,
    },
    userId: {
      type      : DataTypes.INTEGER.UNSIGNED,
      allowNull : false,
      references: { model: 'Users', key: 'id' },
      comment   : 'Recipient user.',
    },
    type: {
      type     : DataTypes.ENUM(
        'low_stock',
        'new_sale',
        'procurement_received',
        'system',
        'shift_open',
        'shift_close',
        'variance_alert',
      ),
      allowNull: false,
    },
    title: {
      type     : DataTypes.STRING(200),
      allowNull: false,
    },
    message: {
      type     : DataTypes.TEXT,
      allowNull: false,
    },
    isRead: {
      type        : DataTypes.BOOLEAN,
      allowNull   : false,
      defaultValue: false,
    },
    readAt: {
      type     : DataTypes.DATE,
      allowNull: true,
    },
    link: {
      type     : DataTypes.STRING(255),
      allowNull: true,
      comment  : 'Optional deep-link for the notification action.',
    },
    metadata: {
      type     : DataTypes.JSON,
      allowNull: true,
      comment  : 'Arbitrary extra data (productId, saleId, etc.).',
    },
  }, {
    tableName : 'Notifications',
    timestamps: true,
  });

  Notification.associate = (models) => {
    Notification.belongsTo(models.User, {
      foreignKey: 'userId',
      as        : 'recipient',
    });
  };

  return Notification;
};
