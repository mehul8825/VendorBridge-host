const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Approval = sequelize.define('Approval', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  quotationId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  requestedById: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  approvedById: {
    type: DataTypes.UUID,
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM('Pending', 'Approved', 'Rejected'),
    defaultValue: 'Pending',
  },
  remarks: {
    type: DataTypes.TEXT,
  },
});

module.exports = Approval;
