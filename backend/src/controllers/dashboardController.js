const { Vendor, RFQ, PurchaseOrder, Quotation, Invoice, Approval } = require('../models');

exports.getDashboardStats = async (req, res) => {
  try {
    const totalVendors = await Vendor.count();
    const activeRFQs = await RFQ.count({ where: { status: 'Open' } });
    const pendingApprovals = await Approval.count({ where: { status: 'Pending' } });
    const totalPOs = await PurchaseOrder.count();
    const totalInvoices = await Invoice.count();
    const totalQuotations = await Quotation.count();

    const recentRFQList = await RFQ.findAll({ limit: 5, order: [['createdAt', 'DESC']] });

    // Calculate total spend from paid invoices
    const paidInvoices = await Invoice.findAll({ where: { status: 'Paid' } });
    const totalSpend = paidInvoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);

    res.json({
      stats: { totalVendors, activeRFQs, pendingApprovals, totalPOs, totalInvoices, totalQuotations, totalSpend },
      recentRFQs: recentRFQList
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
