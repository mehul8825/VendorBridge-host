const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Junction table: tracks which vendors are assigned to which RFQs
const RFQVendor = sequelize.define('RFQVendor', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  rfqId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  vendorId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('Invited', 'Quoted', 'No Response'),
    defaultValue: 'Invited',
  },
});

module.exports = RFQVendor;
