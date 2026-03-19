module.exports = (sequelize, DataTypes) => {
  const Transaction = sequelize.define('Transaction', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    debit: {
      type: DataTypes.DECIMAL(15, 2),
      defaultValue: 0.00
    },
    credit: {
      type: DataTypes.DECIMAL(15, 2),
      defaultValue: 0.00
    },
    gstRate: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 0.00
    },
    gstAmount: {
      type: DataTypes.DECIMAL(15, 2),
      defaultValue: 0.00
    },
    hsnCode: {
      type: DataTypes.STRING,
      allowNull: true
    }
  });

  return Transaction;
};
