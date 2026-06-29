'use strict';

module.exports = (sequelize, DataTypes) => {
  const CashierBalance = sequelize.define('CashierBalance', {
    id: {
      type         : DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey   : true,
    },
    userId: {
      type      : DataTypes.INTEGER.UNSIGNED,
      allowNull : false,
      references: { model: 'Users', key: 'id' },
    },
    branchName: {
      type     : DataTypes.STRING(120),
      allowNull: false,
    },
    shiftDate: {
      type     : DataTypes.DATEONLY,
      allowNull: false,
    },
    openingBalance: {
      type        : DataTypes.DECIMAL(14, 2),
      allowNull   : false,
      defaultValue: 0.00,
      validate    : { min: 0 },
    },
    closingBalance: {
      type     : DataTypes.DECIMAL(14, 2),
      allowNull: true,
    },
    totalSales: {
      type        : DataTypes.DECIMAL(14, 2),
      allowNull   : false,
      defaultValue: 0.00,
    },
    totalRefunds: {
      type        : DataTypes.DECIMAL(12, 2),
      allowNull   : false,
      defaultValue: 0.00,
    },
    cashIn: {
      type        : DataTypes.DECIMAL(12, 2),
      allowNull   : false,
      defaultValue: 0.00,
      comment     : 'Manual cash additions (e.g. float top-up).',
    },
    cashOut: {
      type        : DataTypes.DECIMAL(12, 2),
      allowNull   : false,
      defaultValue: 0.00,
      comment     : 'Manual cash removals (e.g. expense payout).',
    },
    expectedBalance: {
      type: DataTypes.VIRTUAL,
      get() {
        return (
          parseFloat(this.openingBalance || 0) +
          parseFloat(this.totalSales    || 0) -
          parseFloat(this.totalRefunds  || 0) +
          parseFloat(this.cashIn        || 0) -
          parseFloat(this.cashOut       || 0)
        );
      },
    },
    variance: {
      type: DataTypes.VIRTUAL,
      get() {
        if (this.closingBalance == null) return null;
        return parseFloat(this.closingBalance) - this.expectedBalance;
      },
    },
    status: {
      type        : DataTypes.ENUM('open', 'closed'),
      allowNull   : false,
      defaultValue: 'open',
    },
    notes: {
      type     : DataTypes.TEXT,
      allowNull: true,
    },
    openedAt: {
      type        : DataTypes.DATE,
      allowNull   : false,
      defaultValue: DataTypes.NOW,
    },
    closedAt: {
      type     : DataTypes.DATE,
      allowNull: true,
    },
  }, {
    tableName : 'CashierBalances',
    timestamps: true,
  });

  CashierBalance.associate = (models) => {
    CashierBalance.belongsTo(models.User, {
      foreignKey: 'userId',
      as        : 'cashier',
    });
  };

  return CashierBalance;
};
