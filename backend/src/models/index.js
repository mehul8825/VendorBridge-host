const sequelize = require('../config/database');
const User = require('./User');
const Vendor = require('./Vendor');
const RFQ = require('./RFQ');
const Quotation = require('./Quotation');
const PurchaseOrder = require('./PurchaseOrder');
const Invoice = require('./Invoice');
const RFQVendor = require('./RFQVendor');
const Approval = require('./Approval');

// Relationships

// User <-> Vendor (a vendor user has one vendor profile)
User.hasOne(Vendor, { foreignKey: 'userId', as: 'vendorProfile' });
Vendor.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// RFQ <-> User (Creator: Procurement Officer or Admin)
User.hasMany(RFQ, { foreignKey: 'createdBy', as: 'rfqs' });
RFQ.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

// RFQ <-> Vendor (Many-to-Many via RFQVendor junction)
RFQ.belongsToMany(Vendor, { through: RFQVendor, foreignKey: 'rfqId', otherKey: 'vendorId', as: 'assignedVendors' });
Vendor.belongsToMany(RFQ, { through: RFQVendor, foreignKey: 'vendorId', otherKey: 'rfqId', as: 'assignedRFQs' });
RFQ.hasMany(RFQVendor, { foreignKey: 'rfqId', as: 'rfqVendors' });
Vendor.hasMany(RFQVendor, { foreignKey: 'vendorId', as: 'rfqAssignments' });
RFQVendor.belongsTo(RFQ, { foreignKey: 'rfqId', as: 'rfq' });
RFQVendor.belongsTo(Vendor, { foreignKey: 'vendorId', as: 'vendor' });

// Quotation <-> RFQ
RFQ.hasMany(Quotation, { foreignKey: 'rfqId', as: 'quotations' });
Quotation.belongsTo(RFQ, { foreignKey: 'rfqId', as: 'rfq' });

// Quotation <-> Vendor
Vendor.hasMany(Quotation, { foreignKey: 'vendorId', as: 'quotations' });
Quotation.belongsTo(Vendor, { foreignKey: 'vendorId', as: 'vendor' });

// Approval <-> Quotation
Quotation.hasOne(Approval, { foreignKey: 'quotationId', as: 'approval' });
Approval.belongsTo(Quotation, { foreignKey: 'quotationId', as: 'quotation' });

// Approval <-> User (requested by & approved by)
User.hasMany(Approval, { foreignKey: 'requestedById', as: 'requestedApprovals' });
Approval.belongsTo(User, { foreignKey: 'requestedById', as: 'requestedBy' });
User.hasMany(Approval, { foreignKey: 'approvedById', as: 'handledApprovals' });
Approval.belongsTo(User, { foreignKey: 'approvedById', as: 'approvedBy' });

// PurchaseOrder <-> Quotation
Quotation.hasOne(PurchaseOrder, { foreignKey: 'quotationId', as: 'purchaseOrder' });
PurchaseOrder.belongsTo(Quotation, { foreignKey: 'quotationId', as: 'quotation' });

// Invoice <-> PurchaseOrder
PurchaseOrder.hasOne(Invoice, { foreignKey: 'poId', as: 'invoice' });
Invoice.belongsTo(PurchaseOrder, { foreignKey: 'poId', as: 'purchaseOrder' });

module.exports = {
  sequelize,
  User,
  Vendor,
  RFQ,
  Quotation,
  PurchaseOrder,
  Invoice,
  RFQVendor,
  Approval
};
